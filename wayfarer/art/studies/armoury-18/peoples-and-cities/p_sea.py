# Under the water (Build 18.2): what grows on the floor, what lies there, and what swims over it. y 0 is the floor, metres as always. Fish are 1 long, the nose to +z,
# the tail (fi_NAME_t) hung at z -.18, so that it can beat (js/fish.js).
from p_held import *
def GP(a,b,ny=1.0,nz=.12,f=4,x=.0,z=.15):A,B=C(a),C(b);return lambda co,n,t:lerp(A,B,sstep(-.8,.95,n.y*ny+n.z*z+n.x*x))*(1+nz*noise(V3(co.x*f,co.y*f,co.z*f),2))
def HP(a,b,h,nz=.10,f=3):A,B=C(a),C(b);return lambda co,n,t:lerp(A,B,sstep(0,h,co.y))*(lerp(.74,1.14,sstep(-.8,.9,n.y*.6+n.z*.35))*(1+nz*noise(V3(co.x*f,co.y*f,co.z*f),2)))
def SM(n,reach=.5,st=.58):m=M_(n);m.reach=reach;m.strength=st;return m
def sway(m,ob):lit3(m,ob,252);return ob
# a long leaf that bends: both sides, n pieces, broad in the middle
def blade(m,p,a,L,w,c0,c1,n=5,lean=.35,curl=.5,tw=.5,sw=1):
    P0=V3(*p);d=V3(math.sin(a),0,math.cos(a));s=V3(d.z,0,-d.x);V=[];F=[];R=[]
    for i in range(n+1):
        u=i/n;q=P0+V3(0,L*u*(1-.10*lean*u),0)+d*L*lean*(u**1.6)*(1+curl*u);k=w*(math.sin(math.pi*min(1,u*.92+.08))**.7)*(1 if i<n else .08);t=tw*u;ss=s*math.cos(t)+d*math.sin(t);R.append((q,ss*k))
    for q,e in R:V+=[q-e,q+e]
    for q,e in R:o=e.cross(V3(0,1,0));o=o.normalized()*.004 if o.length>1e-6 else d*.004;V+=[q-e+o,q+e+o]
    k=2*(n+1)
    for i in range(n):a0=i*2;F+=[(a0,a0+1,a0+3,a0+2),(k+a0+2,k+a0+3,k+a0+1,k+a0)]
    A,B=C(c0),C(c1);ob=m.mesh(V,F,lambda co,nn,t:lerp(A,B,sstep(0,1,(co-P0).length/L))*(1+.10*noise(V3(co.x*5,co.y*3,co.z*5),1)),angle=180,ao=.35);return sway(m,ob) if sw else ob
KG=((0x2e4a1c,0x9aa83a),(0x3a4a1a,0xb8b042),(0x24482a,0x6aa84a))
def kelp(n,H,stems,seed,c=0,spread=.5):       # a stand of kelp: ropes from the floor, with leaves all the way up and small floats at the foot of each
    m=SM(n,.35);rn=random.Random(seed);a,b=KG[c]
    for k in range(stems):
        an=TAU*k/stems+rn.random();r=spread*rn.uniform(.2,1);x,z=r*math.sin(an),r*math.cos(an);h=H*rn.uniform(.72,1.0);bend=rn.uniform(-.5,.5);P=spline([V3(x,-.05,z),V3(x+.10*bend,h*.35,z+.1),V3(x+.35*bend,h*.70,z+.25*bend),V3(x+.55*bend,h,z+.35)],5)
        sway(m,m.tube(P,lambda u:.030*(1-.55*u),5,HP(a,mxh(a,b,.5),h),angle=60,ao=.4));L=max(5,int(h/.34))
        for i in range(L):
            u=.10+.88*i/L;q=P[min(len(P)-1,int(u*(len(P)-1)))];ang=i*2.4+k;blade(m,(q.x,q.y,q.z),ang,lerp(.95,.55,u)*rn.uniform(.8,1.15),.062,mxh(a,b,.25),b,4,.75,.25,.9)
            if i%2:ball(m,.030,HP(a,b,h),M=TR(q.x+.05*math.sin(ang),q.y+.05,q.z+.05*math.cos(ang)),seg=6,rows=4);sway(m,m.parts[-1][0])
        for i in range(4):ang=i*1.6+k;blade(m,(P[-1].x,P[-1].y-.05,P[-1].z),ang,rn.uniform(.5,.8),.055,mxh(a,b,.5),mxh(b,0xffffff,.15),4,.55,.2,.6)
    for i in range(7):an=TAU*i/7;tb(m,[(spread*.4*math.sin(an),.10,spread*.4*math.cos(an)),(spread*.8*math.sin(an+.3),.05,spread*.8*math.cos(an+.3)),(spread*1.05*math.sin(an+.5),-.05,spread*1.05*math.cos(an+.5))],lambda u:.035*(1-.6*u),a,5,3)
    return m
def sf_kelp0():return kelp('sf_kelp0',5.4,3,3,0,.45)
def sf_kelp1():return kelp('sf_kelp1',3.6,3,8,1,.40)
def sf_kelp2():return kelp('sf_kelp2',1.9,4,5,2,.38)
def sf_grass():       # eelgrass
    m=SM('sf_grass',.2);rn=random.Random(2);[blade(m,(rn.uniform(-.42,.42),-.03,rn.uniform(-.42,.42)),rn.random()*TAU,rn.uniform(.45,.95),.022,0x2c5a2a,0x8ad05a,4,.35,.4,.8) for _ in range(20)];return m
def sf_dulse():       # red weed, low and broad
    m=SM('sf_dulse',.2);rn=random.Random(6)
    for i in range(11):blade(m,(.10*math.sin(i),-.02,.10*math.cos(i)),TAU*i/11+rn.random()*.4,rn.uniform(.38,.72),.085,0x6a1a30,0xe0526a,4,.75,.3,.7)
    return m
def sf_fern():       # a feather of the sea: a rib with fine branches either side
    m=SM('sf_fern',.2);rn=random.Random(4)
    for k in range(5):
        a=TAU*k/5+.4;d=V3(math.sin(a),0,math.cos(a));P=spline([V3(0,-.02,0),d*.16+V3(0,.42,0),d*.42+V3(0,.78,0)],5);sway(m,m.tube(P,lambda u:.013*(1-.6*u),4,HP(0x5a2a5a,0xd890e0,.9),angle=60))
        for i,q in enumerate(P[1:]):
            for s in(-1,1):lf(m,tuple(q),tuple(d*.4+V3(s*d.z,.35,-s*d.x)),(0,1,0),.24*(1-.45*i/len(P)),.022,0x7a3a7a,0xf0b0f0);sway(m,m.parts[-1][0])
    return m
def sf_table():       # coral that grows in shelves
    m=SM('sf_table',.35,.7)
    for (y,r,x,z,q) in((.34,.62,0,0,0),(.62,.86,.12,-.05,1.3),(.92,.58,-.12,.08,2.1)):
        pr=[(0,-.05),(r*.55,-.045),(r*.96,-.008),(r,.012),(r*.93,.034),(r*.5,.028),(0,.02)]
        m.lathe(pr,17,lambda co,n,t:(lerp(C(0xa8603a),C(0xffd08a),sstep(-.3,.9,n.y))*(1+.26*noise(V3(co.x*9,co.y*9,co.z*9),1))),M=TR(x,y,z)@RX(.05*math.sin(q))@RZ(.07*math.cos(q)),deform=lambda v,a,q=q:V3(v.x*(1+.13*math.sin(a*3+q)+.06*math.sin(a*7)),v.y+.02*math.sin(a*5+q),v.z*(1+.13*math.sin(a*3+q)+.06*math.sin(a*7))),angle=50)
    tb(m,[(0,-.08,0),(.03,.35,0),(-.02,.92,.03)],lambda u:.15*(1-.45*u),0x9a5a38,8,4,GP(0x7a4228,0xd8905a));return m
def sf_brain():
    m=SM('sf_brain',.2,.7)
    for (x,z,r) in((0,0,.55),(.62,.25,.34),(-.42,.46,.27)):
        m.lathe([(r*math.sin(math.pi*.5*i/9),r*.78*math.cos(math.pi*.5*i/9)) for i in range(10)][::-1],22,lambda co,n,t:lerp(C(0x3a6a4a),C(0xc8e06a),sstep(-.35,.4,math.sin(co.x*26+5*noise(V3(co.x*3,co.y*3,co.z*3),1))+math.sin(co.z*26+5*noise(V3(co.z*3,co.x*3,co.y*3),2))*.8)*.5+.5*sstep(-.2,1,n.y)-.12),M=TR(x,-.03,z),caps=False,deform=lambda v,a:v*(1+.035*math.sin(a*9)+.03*math.sin(v.y*30)),angle=70)
    return m
def sf_tube():       # a cluster of tubes that breathe
    m=SM('sf_tube',.25,.65);rn=random.Random(3)
    for i in range(9):
        a=i*2.4;r=.075*math.sqrt(i);x,z=r*1.9*math.sin(a),r*1.9*math.cos(a);h=rn.uniform(.42,1.05);w=rn.uniform(.062,.10);c0,c1=((0x5a2a8a,0xc88af0),(0x7a3a1a,0xffa850),(0x1a6a6a,0x7af0d8))[i%3]
        m.lathe([(w*.8,-.06),(w*.9,h*.3),(w*1.12,h*.85),(w*1.2,h),(w*.86,h*.985),(w*.72,h*.75),(0,h*.70)],9,lambda co,n,t,c0=c0,c1=c1,h=h:lerp(C(c0),C(c1),sstep(-.05,h,co.y))*(lerp(.72,1.12,sstep(-.6,.9,n.y+n.z*.3))),M=TR(x,0,z)@RX(.16*math.cos(a))@RZ(-.16*math.sin(a)),caps=False,angle=60)
    return m
def sf_anem():       # a sea flower with fingers
    m=SM('sf_anem',.15,.6);m.lathe([(.17,-.03),(.14,.05),(.13,.16),(.20,.22),(.16,.235),(0,.21)],14,GP(0x8a3a4a,0xf09a8a),caps=False,angle=60)
    for i in range(26):
        a=i*2.39996;r=.035*math.sqrt(i+.5);d=V3(math.sin(a),0,math.cos(a));p=V3(r*math.sin(a),.20,r*math.cos(a));sway(m,m.tube([p,p+d*.05+V3(0,.13,0),p+d*(.07+r*.6)+V3(0,.24-.25*r,0)],lambda u:.0135*(1-.35*u)+(.006 if u>.9 else 0),5,lambda co,n,t:lerp(C(0xf07a9a),C(0xfff0c0),sstep(.24,.42,co.y)),angle=60,ao=.3))
    return m
def sf_star():
    m=SM('sf_star',.06,.5)
    for (x,z,R,q,c0,c1) in((0,0,.17,.3,0xc0482a,0xffb060),(.36,.22,.115,1.1,0x7a3a8a,0xe8a0f0)):
        V=[V3(x,.052,z)]+[V3(x+(R if i%2==0 else R*.40)*math.sin(q+TAU*i/10),.006 if i%2==0 else .020,z+(R if i%2==0 else R*.40)*math.cos(q+TAU*i/10)) for i in range(10)]+[V3(x,-.01,z)];F=[(0,1+i,1+(i+1)%10) for i in range(10)]+[(11,1+(i+1)%10,1+i) for i in range(10)]
        m.mesh(V,F,lambda co,n,t,c0=c0,c1=c1:lerp(C(c0),C(c1),sstep(.0,.05,co.y)*.8+.2*sstep(.2,.9,n.y)),angle=20)
        for k in range(5):a=q+TAU*k/5;[ball(m,.007,flat3(0xfff0d0),M=TR(x+R*u*math.sin(a),.052*(1-u)+.010,z+R*u*math.cos(a)),seg=4,rows=3) for u in(.25,.5,.75)]
    return m
def sf_urchin():
    m=SM('sf_urchin',.1,.5)
    for (x,z,r) in((0,0,.10),(.30,-.12,.075),(-.16,.27,.085)):
        ball(m,r,GP(0x241830,0x6a3a7a),M=TR(x,r*.72,z),seg=10,rows=6)
        for i in range(34):
            z1=1-1.25*(i+.5)/34;a=i*2.39996;q=math.sqrt(max(0,1-z1*z1));d=V3(q*math.cos(a),z1,q*math.sin(a));o=V3(x,r*.72,z);s=d.orthogonal().normalized();e=d.cross(s);b=o+d*r*.9;t=o+d*r*2.35;w=.008;V=[b+s*w,b+(e*.866-s*.5)*w,b-(e*.866+s*.5)*w,t];m.mesh(V,[(0,1,3),(1,2,3),(2,0,3)],lambda co,n,t,o=o,r=r:lerp(C(0x1a1024),C(0xa87ac0),sstep(r,r*2.4,(co-o).length)),angle=180,ao=.2)
    return m
def shellhalf(m,R,M,c0,c1,inn,n=9,k=5,th=.10):       # one half of a great shell: ribs, a wavy lip, pale inside
    def pt(u,v,o=0):       # u 0 hinge..1 lip, v -1..1 across
        a=v*1.18;w=1+.055*math.cos(v*math.pi*n)*u;r=R*u*w;y=R*.40*math.sin(math.pi*min(1,u*.86))*(1-.45*v*v)+.05*R*math.cos(v*math.pi*n)*u*u;return V3(r*math.sin(a),y+o,r*math.cos(a))
    U=[0.04,.22,.42,.62,.80,.93,1.0];W=[-1+2*i/(n*2) for i in range(n*2+1)]
    m.loft([[M@pt(u,v) for v in W] for u in U],lambda co,nn,t:lerp(C(c0),C(c1),sstep(.05,1.0,(M.inverted()@co).length/R))*(1+.16*noise(V3(co.x*6,co.y*6,co.z*6),1))*lerp(.76,1.12,sstep(-.6,.9,nn.y)),closed=False,caps=False,angle=70);orient(m.parts[-1][0],M.to_3x3()@V3(0,1,0))
    m.loft([[M@(pt(u,v,-th*R*(.6+.4*(1-u)))*1.0) for v in W] for u in U],lambda co,nn,t:lerp(C(inn),C(0xfff8f0),sstep(.2,.9,noise(V3(co.x*4,co.y*4,co.z*4),1)*.5+.5)),closed=False,caps=False,angle=70);orient(m.parts[-1][0],M.to_3x3()@V3(0,-1,0))
    m.loft([[M@pt(1.0,v),M@pt(1.0,v,-th*R*.6)] for v in W],flat3(mxh(c1,0xffffff,.5)),closed=False,caps=False,angle=70);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1))
def sf_clam():       # a great clam, open: what lies in it is put there by the game
    m=SM('sf_clam',.3);B=RX(math.pi);shellhalf(m,.62,TR(0,.30,-.34)@B@RY(math.pi)@RX(-.10)@RY(math.pi)@Matrix.Diagonal((1,1,1,1)),0x6a5a4a,0xc8b8a0,0xe8c8d8);shellhalf(m,.62,TR(0,.34,-.34)@RX(-.80),0x6a5a4a,0xd0c0a8,0xf0d0e0)
    for s in range(9):a=-1.0+2.0*s/8;tb(m,[(.50*math.sin(a),.24,-.34+.50*math.cos(a)),(.56*math.sin(a),.34+.02*math.cos(s*3),-.34+.56*math.cos(a))],.045,0x3a7ac8,6,1,GP(0x1a4a9a,0x6ad0f0));sway(m,m.parts[-1][0])
    ball(m,.24,GP(0xb86a8a,0xffc8d8),M=TR(0,.16,-.06)@Matrix.Diagonal((1.35,.42,1,1)),seg=14,rows=7);return m
def sf_oyster(op=0):
    m=SM('sf_oysto' if op else 'sf_oyst',.1);shellhalf(m,.17,TR(0,.075,-.09)@RX(math.pi)@RY(math.pi),0x4a4a42,0x8a8a7a,0xe0e4ec,5);shellhalf(m,.17,TR(0,.080,-.09)@RX(-.85 if op else -.02),0x4a4a42,0x9a9a88,0xe0e4ec,5)
    if op:glow(m,ball(m,.026,lambda co,n,t:lerp(C(0xc8c8e0),C(0xffffff),sstep(-.3,.8,n.y)),M=TR(0,.075,.0),seg=9,rows=6))
    return m
def sf_oyst():return sf_oyster(0)
def sf_oysto():return sf_oyster(1)
def sf_conch():       # a big whorled shell, lying
    m=SM('sf_conch',.12);P=[];n=46
    for i in range(n):u=i/(n-1);a=u*TAU*3.1;r=.155*(1-u)**1.15;P.append(V3(r*math.cos(a)*.75,.115+r*math.sin(a)*.62-.03*u,-.13+.36*u))
    m.tube(P,lambda u:.105*(1-u)**.9+.006,9,lambda co,n,t:lerp(C(0xb8683a),C(0xffe4b8),sstep(-.6,.9,n.y*.7+.4*math.sin(co.z*46))),angle=60);m.lathe([(.02,-.02),(.10,.0),(.135,.05),(.115,.07),(.05,.03),(0,.015)],12,lambda co,n,t:lerp(C(0xf07a8a),C(0xffd8d0),sstep(-.3,.9,n.y)),M=TR(.10,.11,-.17)@RX(-1.35)@RZ(-.4)@Matrix.Diagonal((1,1,.72,1)),caps=False,angle=70);return m
def sf_sponge():
    m=SM('sf_sponge',.2,.8);[m.lathe([(r*.55,-.04),(r*.9,h*.2),(r*1.05,h*.6),(r*.92,h*.92),(r*.55,h),(r*.38,h*.82),(0,h*.70)],13,lambda co,n,t,c=c:C(c)*(lerp(.66,1.16,sstep(-.6,.9,n.y))*(1+.36*noise(V3(co.x*14,co.y*14,co.z*14),1))),M=TR(x,0,z),caps=False,deform=lambda v,a,q=x:v*(1+.10*math.sin(a*3+q*9)+.05*math.sin(a*8+v.y*20)),angle=60) for x,z,r,h,c in((0,0,.24,.46,0xf0c040),(.36,.12,.17,.30,0xe89030),(-.24,.24,.14,.24,0xf0d070))];return m
def weedy(m,x,y,z,n,s,seed,c=(0x2e4a1c,0x9ac04a)):rn=random.Random(seed);[blade(m,(x+rn.uniform(-.2,.2)*s,y,z+rn.uniform(-.2,.2)*s),rn.random()*TAU,rn.uniform(.25,.55)*s,.03*s,c[0],c[1],3,.6,.3,.6) for _ in range(n)]
def srock(n,parts,seed):
    m=SM(n,.5,.65);rn=random.Random(seed)
    for (x,y,z,sx,sy,sz) in parts:rocky(m,(x,y,z),(sx,sy,sz),0x7a8078,seed=rn.randint(1,99),seg=13,rows=9,k=.30,paint=tag(lambda co,nn,t:lerp(lerp(C(0x3a4444),C(0x9aa094),sstep(-.6,.8,nn.y+.25*noise(V3(co.x*2,co.y*2,co.z*2),2))),C(0x5a7a3a),sstep(.15,.55,noise(V3(co.x*1.6,co.y*1.6,co.z*1.6),3)+.35*nn.y-.12)*.85)*(1+.16*noise(V3(co.x*7,co.y*7,co.z*7),1)),8))
    for (x,y,z,sx,sy,sz) in parts:
        for i in range(4):a=rn.random()*TAU;weedy(m,x+sx*.55*math.sin(a),y+sy*1.42,z+sz*.55*math.cos(a),3,.9,rn.randint(1,999));
        for i in range(7):a=rn.random()*TAU;q=rn.uniform(.35,.85);r=.028*rn.uniform(.7,1.5);cy(m,r,r*.55,r*1.1,(x+sx*.93*math.sin(a),y+sy*q*1.2,z+sz*.93*math.cos(a)),0xe0dcc8,6,R=RZ(-math.sin(a)*1.1)@RX(math.cos(a)*1.1))
    return m
def sf_rock0():return srock('sf_rock0',[(0,-.1,0,1.15,.80,.95),(1.05,-.1,.45,.62,.42,.55)],3)
def sf_rock1():return srock('sf_rock1',[(0,-.12,0,.72,.52,.66)],7)
def sf_rock2():return srock('sf_rock2',[(0,-.2,0,1.5,1.9,1.25),(1.35,-.15,.5,.8,.9,.8),(-1.1,-.15,-.5,.9,.7,.8)],11)
def sf_arch():       # a bow of rock that the water has worn through, 6 m across
    m=SM('sf_arch',.8,.7);P=[V3(-2.7,-.6,0),V3(-2.45,1.3,.15),V3(-1.5,2.75,.1),V3(.1,3.25,-.1),V3(1.6,2.7,0),V3(2.5,1.2,.1),V3(2.8,-.6,0)];ST=lambda co,nn,t:lerp(lerp(C(0x38424a),C(0x9aa49a),sstep(-.6,.8,nn.y+.3*noise(V3(co.x*1.4,co.y*1.4,co.z*1.4),2))),C(0x5a7a3a),sstep(.2,.6,noise(V3(co.x*.9,co.y*.9,co.z*.9),3)+.4*nn.y-.12)*.85)*(1+.14*noise(V3(co.x*5,co.y*5,co.z*5),1))
    Q=spline(P,5);R=[];
    for i,p in enumerate(Q):
        u=i/(len(Q)-1);t=(Q[min(len(Q)-1,i+1)]-Q[max(0,i-1)]).normalized();s=V3(0,0,1);e=t.cross(s).normalized();r=lerp(.62,1.05,abs(u-.5)*2)**1.0;R.append([p+(s*math.cos(TAU*j/12)*1.05+e*math.sin(TAU*j/12)*.80)*r*(1+.30*noise(V3(p.x*.7+math.cos(TAU*j/12),p.y*.7+math.sin(TAU*j/12),j*.4),1)) for j in range(12)])
    m.loft(R,tag(ST,8),angle=30);[weedy(m,x,y,z,5,1.4,i) for i,(x,y,z) in enumerate(((-.9,3.7,.1),(.7,3.75,-.1),(-1.9,2.9,.3),(2.0,2.8,0)))];[blade(m,(x,2.4,z),i*1.3,-1.1,.05,0x3a4a1a,0xa8b048,4,-.2,.2,.5) for i,(x,z) in enumerate(((-.8,.2),(.2,-.2),(.9,.25),(-.3,.3)))];return m
def sf_vent():       # where air comes out of the ground
    m=SM('sf_vent',.3,.7)
    for (x,z,r,h) in((0,0,.40,.55),(.55,.22,.24,.32),(-.36,.42,.20,.24)):m.lathe([(r*1.5,-.08),(r*1.15,h*.25),(r*.72,h*.72),(r*.55,h),(r*.36,h*.94),(r*.26,h*.5),(0,h*.4)],13,lambda co,n,t:lerp(C(0x4a4a44),C(0xe8dcb0),sstep(-.2,1,n.y*.6+co.y*.9))*(1+.22*noise(V3(co.x*8,co.y*8,co.z*8),1)),M=TR(x,0,z),caps=False,deform=lambda v,a:v*(1+.10*math.sin(a*4+r*20)),angle=45)
    return m
# ---------------------------------------------------------------- what people have lost
def sf_amph():       # jars from a trader that went down
    m=SM('sf_amph',.2,.65)
    def jar(M,H,c,br=0):
        P=[(0,0),(.03,.02),(.09,.12),(.155,.30),(.17,.46),(.13,.62),(.055,.72),(.05,.86),(.075,.90),(.05,.915),(.035,.80)];P=[(r*H,y*H) for r,y in P];P=P[:6] if br else P
        m.lathe(P,13,lambda co,n,t:lerp(C(c)*.55,C(c)*1.12,sstep(-.7,.9,n.y*.6+n.z*.3+.2))*(1+.2*noise(V3(co.x*6,co.y*6,co.z*6),1)),M=M,caps=False,angle=55)
        if not br:[m.tube(spline([M@V3(s*.05*H,.84*H,0),M@V3(s*.15*H,.80*H,0),M@V3(s*.135*H,.62*H,0)],4),.016*H,5,PT(c),angle=60) for s in(-1,1)]
    jar(TR(0,.12,0)@RX(1.35)@RY(.4),1.05,0xb8683a);jar(TR(.46,.10,.30)@RY(2.1)@RX(1.42),.95,0xc8805a);jar(TR(-.44,-.10,.20)@RX(.22)@RZ(.16),1.0,0xa8583a);jar(TR(.10,.08,.72)@RY(1.2)@RX(1.3),.8,0xb87048,1);[lf(m,(.3+.1*i,.02,.8+.06*i),(math.sin(i*2),.05,math.cos(i*2)),(0,1,0),.10,.05,0x9a5030,0xb87048) for i in range(5)];weedy(m,-.40,.75,.24,5,.8,3);return m
def sf_crates():
    m=SM('sf_crates',.3,.65);W=lambda c:TM(c)
    def crate(M,s,c,broken=0):
        for i in range(5):
            if broken and i in(1,3):continue
            y=-s/2+s*(i+.5)/5
            for q in(-1,1):m.box((s*.96,s/5*.88,.035),W(vr(c,.12)),bevel=.008,segs=1,M=M@TR(0,y,q*s/2));m.box((.035,s/5*.88,s*.96),W(vr(c,.12)),bevel=.008,segs=1,M=M@TR(q*s/2,y,0))
        for a in(-1,1):
            for b in(-1,1):m.box((.07,s*1.02,.07),W(hx(c,.7)),bevel=.01,segs=1,M=M@TR(a*s/2,0,b*s/2))
        if not broken:[m.box((s*.98/4*.9,.035,s),W(vr(c,.12)),bevel=.008,segs=1,M=M@TR(-s/2+s*(i+.5)/4,s/2,0)) for i in range(4)]
    crate(TR(0,.30,0)@RZ(.14)@RY(.3),.72,0x6a5a42);crate(TR(.92,.22,.30)@RX(.45)@RY(1.0),.62,0x5e5440,1);crate(TR(-.55,.16,.75)@RZ(-.5)@RX(.2),.50,0x70604a);weedy(m,.1,.62,0,6,1,5);weedy(m,.9,.4,.3,4,.8,6);return m
def sf_cannon():
    m=SM('sf_cannon',.2,.6);M=TR(0,.16,-.8)@RZ(.06)@RX(math.pi/2-.10);I=lambda co,n,t:lerp(C(0x2a3432),C(0x8a9a8a),sstep(-.5,.9,n.y))*(1+.3*noise(V3(co.x*8,co.y*8,co.z*8),2));m.lathe([(0,-.16),(.07,-.14),(.05,-.06),(.17,-.02),(.19,.10),(.165,.35),(.17,.40),(.145,.80),(.15,.86),(.12,1.45),(.15,1.55),(.15,1.62),(.075,1.63),(.07,1.35),(0,1.33)],14,I,M=M,caps=False,angle=45);cy(m,.05,.05,.52,(-.26,.21,-.18),0x3a4440,8,I,RZ(-math.pi/2));weedy(m,.0,.30,.2,6,.8,4);return m
def sf_chest():       # a sea chest, its lid up, and what is left in it
    m=SM('sf_chest',.25,.65);W=0x5a4a38;[m.box((.96,.125,.05),TM(vr(W,.12)),bevel=.01,segs=1,M=TR(0,.07+.135*i,q*.30)) for i in range(4) for q in(-1,1)];[m.box((.05,.125,.56),TM(vr(W,.12)),bevel=.01,segs=1,M=TR(q*.46,.07+.135*i,0)) for i in range(4) for q in(-1,1)];m.box((.94,.05,.58),TM(W),bevel=.01,M=TR(0,.03,0))
    L=TR(0,.56,-.31)@RX(-1.15);m.loft([[L@V3(x,.30*math.sin(math.pi*u),.62*(1-math.cos(math.pi*u))/2) for u in [i/8 for i in range(9)]] for x in(-.50,.50)],TM(W),closed=False,caps=False,angle=40);orient(m.parts[-1][0],L.to_3x3()@V3(0,1,0));m.loft([[L@V3(x,.27*math.sin(math.pi*u),.03+.56*(1-math.cos(math.pi*u))/2) for u in [i/8 for i in range(9)]] for x in(-.48,.48)],flat3(0x2a2018),closed=False,caps=False,angle=40);orient(m.parts[-1][0],L.to_3x3()@V3(0,-1,0))
    I=GP(0x4a4030,0xb09a5a);[m.box((.07,.60,.02),I,bevel=.006,segs=1,M=TR(x,.30,.335)) for x in(-.32,.32)];[m.tube([L@V3(x,.32*math.sin(math.pi*u),.62*(1-math.cos(math.pi*u))/2) for u in [i/8 for i in range(9)]],.022,5,I,angle=60) for x in(-.32,.32)]
    m.lathe([(0,.16),(.25,.10),(.44,0)],14,lambda co,n,t:lerp(C(0xc88a1a),C(0xffe070),sstep(-.2,.6,noise(V3(co.x*22,co.y*22,co.z*22),1))),M=TR(0,.40,0)@Matrix.Diagonal((1,1,.60,1)),caps=False,angle=20);rn=random.Random(5);[cy(m,.035,.035,.010,(rn.uniform(-.34,.34),.46+rn.uniform(0,.06),rn.uniform(-.16,.18)),GOLD,8,brs(),RX(rn.uniform(-.7,.7))@RZ(rn.uniform(-.7,.7))) for _ in range(16)];[glow(m,ball(m,.03,flat3(c),M=TR(x,.55,z)@Matrix.Diagonal((1,1.2,1,1)),seg=6,rows=4)) for x,z,c in((-.18,.05,0xff5a6a),(.22,-.04,0x6ad0ff),(.04,.13,0x9aff8a))];weedy(m,.44,.52,-.2,4,.7,8);return m
# ---------------------------------------------------------------- the lower town
def sf_lamp():       # a light of the sea-folk: a stalk of coral with a pearl as big as a head in its fingers
    m=SM('sf_lamp',.3);P=GP(0xb05a6a,0xffb8a0);tb(m,[(0,-.1,0),(.06,.7,.04),(-.05,1.4,0),(.02,2.05,.02)],lambda u:.12*(1-.45*u),0,8,5,P)
    for i in range(5):a=TAU*i/5;tb(m,[(0,1.95,0),(.21*math.sin(a),2.10,.21*math.cos(a)),(.25*math.sin(a+.2),2.36,.25*math.cos(a+.2)),(.13*math.sin(a+.3),2.62,.13*math.cos(a+.3))],lambda u:.045*(1-.6*u),0,6,4,P)
    glow(m,ball(m,.185,lambda co,n,t:lerp(C(0xa8e8ff),C(0xfffbe8),sstep(-.6,.7,n.y+.3*noise(co,5))),M=TR(0,2.30,0),seg=14,rows=9));[tb(m,[(0,.02,0),(.35*math.sin(a),.05,.35*math.cos(a)),(.52*math.sin(a+.2),-.08,.52*math.cos(a+.2))],lambda u:.06*(1-.6*u),0,6,3,P) for a in(0,1.6,3.1,4.6)];return m
def sf_dome():       # a hall of the sea-folk: a dome of shell on ribs of coral, 9 m across, open to +z
    m=SM('sf_dome',.9,.62);R=4.4;K=11
    for i in range(K):       # leaves of shell, one over the other, with a gap where the way in is
        a0=.62+(TAU-1.24)*i/K;a1=.62+(TAU-1.24)*(i+1.10)/K;c=(0xe8b8c8,0xf4d8c0,0xb8d8e8)[i%3]
        G=[[V3((R*math.cos(e)*(1+.05*math.sin(math.pi*v)))*math.sin(lerp(a0,a1,v)),R*.92*math.sin(e)-.05,(R*math.cos(e)*(1+.05*math.sin(math.pi*v)))*math.cos(lerp(a0,a1,v))) for v in [j/6 for j in range(7)]] for e in [math.pi*.5*u for u in(0,.12,.26,.42,.58,.74,.88,.97)]]
        m.loft(G,lambda co,n,t,c=c:C(c)*(lerp(.68,1.14,sstep(-.5,.9,n.y*.6+n.z*.3+.1))*(1+.10*math.sin(co.y*9)+.08*noise(V3(co.x*2,co.y*2,co.z*2),1))),closed=False,caps=False,angle=70);ob=m.parts[-1][0];orient(ob,V3(math.sin((a0+a1)/2),.5,math.cos((a0+a1)/2)))
        m.loft([[p*.965 for p in r] for r in G],lambda co,n,t:lerp(C(0xc88aa0),C(0xffeef0),sstep(0,4,co.y)),closed=False,caps=False,angle=70,ao=.3);orient(m.parts[-1][0],-V3(math.sin((a0+a1)/2),.5,math.cos((a0+a1)/2)))
        m.tube([V3(R*1.03*math.cos(e)*math.sin(a0),R*.95*math.sin(e)-.05,R*1.03*math.cos(e)*math.cos(a0)) for e in [math.pi*.5*u for u in(0,.2,.4,.6,.8,.98)]],lambda u:.15*(1-.5*u),7,GP(0xa8566a,0xffb0a0),angle=60)
    for s in(-1,1):m.tube(spline([V3(s*2.75,-.2,3.45),V3(s*2.6,1.7,3.75),V3(s*1.5,3.35,3.3),V3(s*.05,4.0,2.4)],5),lambda u:.24*(1-.35*u),8,GP(0xa8566a,0xffb0a0),angle=60)
    ball(m,.55,GP(0xd8c0b0,0xfff4e8),M=TR(0,R*.92+.05,0),seg=14,rows=9);[glow(m,ball(m,.12,flat3(0xd0f4ff),M=TR(2.45*math.sin(a),2.4,2.45*math.cos(a)),seg=8,rows=6)) for a in(1.4,2.4,3.14,3.9,4.9)]
    m.lathe([(3.9,0),(3.95,.10),(3.6,.14),(0,.14)],28,lambda co,n,t:lerp(C(0xb8a888),C(0xf4e8d0),sstep(-.2,.9,math.sin(math.hypot(co.x,co.z)*6)*.5+.4*noise(V3(co.x*2,0,co.z*2),1)+.3)),caps=False,angle=30);return m
def sf_gate():       # two ribs of something very large, and a shell between them
    m=SM('sf_gate',.7);B=GP(0x9a9280,0xf4ecd8)
    for s in(-1,1):m.tube(spline([V3(s*2.3,-.6,0),V3(s*2.75,1.5,.1),V3(s*2.2,3.5,.05),V3(s*.55,4.75,0),V3(s*.02,4.85,0)],6),lambda u:.30*(1-.45*u),9,B,angle=60);[tb(m,[(s*2.45,.35+.9*i,0),(s*(2.72-.12*i),.55+.9*i,.42)],lambda u:.05*(1-u*.7),0,5,1,GP(0xb05a6a,0xffb8a0)) for i in range(3)]
    shellhalf(m,.95,TR(0,4.35,.10)@RX(math.pi/2+.1),0xd87a8a,0xffd8c8,0xfff0f0,7);glow(m,ball(m,.17,flat3(0xc8f4ff),M=TR(0,4.55,.42),seg=10,rows=7));[tb(m,[(x,4.7-.12*abs(i),0),(x+.02,4.0-.2*(i%2),.05),(x,3.4-.25*(i%3),0)],.016,0x3a5a2a,4,3) for i,x in enumerate((-1.5,-1.0,-.5,.5,1.0,1.5))];return m
def sf_bed():       # where one of them sleeps: a clam with a bed of weed
    m=SM('sf_bed',.4);shellhalf(m,1.25,TR(0,.40,-.70)@RX(math.pi)@RY(math.pi),0x9a7a8a,0xe8c8d0,0xffeef0,9);shellhalf(m,1.25,TR(0,.46,-.72)@RX(-1.05),0x9a7a8a,0xf0d0d8,0xffeef0,9);ball(m,.62,GP(0x2a6a4a,0x8ad08a),M=TR(0,.30,-.02)@Matrix.Diagonal((1.25,.28,1,1)),seg=16,rows=8);weedy(m,0,.38,-.1,14,1.0,2,(0x2a6a4a,0x9ae09a));ball(m,.20,GP(0xc8a8c8,0xfff0ff),M=TR(.02,.46,-.50)@Matrix.Diagonal((1.5,.55,.8,1)),seg=12,rows=7);return m
def sf_seat():
    m=SM('sf_seat',.4);[m.lathe([(.30,-.05),(.24,.2),(.30,.42),(.34,.46),(.30,.50),(0,.47)],14,GP(0xb05a6a,0xffb8a0),caps=False,angle=50)];shellhalf(m,.62,TR(0,.46,-.26)@RX(-1.35),0xc87a98,0xffd0dc,0xfff4f4,7);return m
def sf_table2():       # a table on a stalk, and what is on it
    m=SM('sf_table2',.4);m.lathe([(.34,-.05),(.16,.16),(.13,.45),(.26,.64),(.0,.66)],12,GP(0xb05a6a,0xffb8a0),caps=False,angle=50);m.lathe([(0,.64),(.78,.65),(.84,.69),(.78,.73),(0,.72)],24,lambda co,n,t:lerp(C(0xc8a0b0),C(0xfff0f0),sstep(-.3,.9,math.sin(math.hypot(co.x,co.z)*22)*.4+n.y*.5)),caps=False,angle=40);[ball(m,.055,GP(0x8ab8c8,0xf0fcff),M=TR(x,.77,z),seg=8,rows=6) for x,z in((.2,.1),(.3,-.05),(.1,-.2))];m.lathe([(.05,.73),(.13,.78),(.16,.86),(.14,.86),(.09,.79),(0,.76)],12,GP(0xd87a6a,0xffd0b8),M=TR(-.32,0,.12),caps=False,angle=50);return m
def sf_loom():       # a frame of whalebone with a net of light in it
    m=SM('sf_loom',.3);B=GP(0x9a9280,0xf4ecd8);[tb(m,[(s*.72,-.1,0),(s*.80,.9,.05),(s*.62,1.9,0)],.055,0,7,4,B) for s in(-1,1)];tb(m,[(-.72,1.85,0),(0,2.0,0),(.72,1.85,0)],.05,0,7,4,B);tb(m,[(-.76,.35,0),(.76,.35,0)],.04,0,6,1,B);[tb(m,[(-.62+.155*i,.35,0),(-.62+.155*i,1.94-.09*abs(i-4)/4,0)],.008,0x9adce8,4,1,flat3(0xa8e8f0)) for i in range(9)];[tb(m,[(-.64,.5+.11*i,.012*(1 if i%2 else -1)),(.64,.5+.11*i,.012*(-1 if i%2 else 1))],.011,0,4,1,flat3((0x6ac8d8,0xf0a8c0,0xe8e0a0)[i%3])) for i in range(8)];return m
# ---------------------------------------------------------------- what swims
def eye(m,x,y,z,r=.030,c=0xf4e8c0,lo=0):
    if lo:
        for s in(-1,1):ball(m,r,flat3(0x181820),M=TR(s*x,y,z)@Matrix.Diagonal((.5,1,1,1)),seg=5,rows=3)
        return
    for s in(-1,1):ball(m,r,flat3(c),M=TR(s*x,y,z)@Matrix.Diagonal((.55,1,1,1)),seg=8,rows=5);ball(m,r*.62,flat3(0x101018),M=TR(s*(x+r*.34),y,z+r*.10)@Matrix.Diagonal((.40,1,1,1)),seg=6,rows=4)
def fin(m,P,paint,w=.004):       # a flat fin in the plane x=0, or wherever its points are: seen from both sides
    n=len(P);P=[V3(*p) for p in P];q=(P[1]-P[0]).cross(P[2]-P[0]).normalized()*w;m.mesh(P+[p+q for p in P],[tuple(range(n))[::-1],tuple(range(n,2*n))],paint,angle=180,ao=.2)
def fish(n,Z,paint,finp,dorsal,anal,pect,tail,ey=(.05,.045,.34),er=.026,seg=10,parts=('b','t')):
    """Z: [(z, up, down, half width)] from the nose to the root of the tail; the hinge is the section nearest z -.18"""
    Z=sorted(Z,reverse=True);H=min(range(len(Z)),key=lambda i:abs(Z[i][0]+.18));out=[]
    ring=lambda z,u,d,w:[V3(w*math.sin(TAU*j/seg),(u if math.cos(TAU*j/seg)>=0 else d)*math.cos(TAU*j/seg),z) for j in range(seg)]
    if 'b' in parts:
        m=SM('fi_'+n,.12,.35);m.loft([ring(*q) for q in Z[:H+1]],paint,angle=70);eye(m,*ey,er,lo=seg<7)
        for P in dorsal+anal:fin(m,P,finp)
        for P in pect:fin(m,P,finp);fin(m,[(-x,y,z) for x,y,z in P],finp)
        out.append(m)
    if 't' in parts:
        z0=Z[H][0];m=SM('fi_'+n+'_t',.12,.35);S=lambda co:V3(co.x,co.y,co.z+z0);m.loft([[p-V3(0,0,z0) for p in ring(*q)] for q in Z[H:]],lambda co,nn,t:paint(S(co),nn,t),angle=70)
        for P in tail:fin(m,[(x,y,z-z0) for x,y,z in P],lambda co,nn,t:finp(S(co),nn,t))
        out.append(m)
    return out[0]
def FC(back,side_,belly,f=None):
    A,B,D=C(back),C(side_),C(belly)
    def p(co,n,t):
        c=lerp(lerp(D,B,sstep(-.75,-.05,n.y)),A,sstep(.15,.80,n.y+.6*co.y));c=c*(1+.10*noise(V3(co.x*20,co.y*20,co.z*20),1))
        return f(co,n,c) if f else c
    return p
DT=lambda c,k=1.0:(lambda co,n,t:C(c)*(lerp(.82,1.1,sstep(-.3,.3,co.y))*k))
_F={}
def reg(n,*a,**k):_F[n]=(a,k)
TL=lambda h,z=-.50,q=-.30:[[(0,.030,q),(0,h,z),(0,h*.42,z+.045),(0,-h*.42,z+.045),(0,-h,z),(0,-.030,q)]]
reg('perch',[(.50,.012,.012,.010),(.43,.055,.045,.042),(.30,.115,.085,.066),(.12,.150,.110,.072),(-.04,.125,.095,.060),(-.18,.080,.062,.042),(-.30,.040,.036,.020)],FC(0x3a5a34,0x8aa04a,0xf0e8c0,lambda co,n,c:c*(.52 if math.sin(co.z*30+.6)>.55 and co.y>-.05 else 1)),DT(0xe0562a),[[(0,.13,.22),(0,.255,.14),(0,.225,.0),(0,.105,-.08)]],[[(0,-.075,-.05),(0,-.165,-.09),(0,-.06,-.20)]],[[(.055,-.05,.20),(.16,-.10,.10),(.12,-.13,.06),(.055,-.08,.14)]],TL(.135))
reg('pike',[(.50,.014,.012,.020),(.40,.032,.028,.036),(.26,.058,.050,.044),(.08,.072,.064,.048),(-.08,.070,.062,.046),(-.18,.060,.054,.038),(-.32,.030,.028,.018)],FC(0x34482a,0x7a8a4a,0xf0ecd0,lambda co,n,c:lerp(c,C(0xe0dc9a),.6) if noise(V3(co.x*30,co.y*34,co.z*22),4)>.34 else c),DT(0xa8683a),[[(0,.055,-.10),(0,.155,-.17),(0,.125,-.24),(0,.040,-.26)]],[[(0,-.050,-.12),(0,-.140,-.19),(0,-.035,-.26)]],[[(.042,-.03,.24),(.10,-.075,.17),(.042,-.05,.18)]],TL(.120,-.50,-.32),ey=(.030,.030,.36),er=.018)
reg('carp',[(.50,.020,.022,.022),(.42,.070,.060,.055),(.28,.135,.105,.085),(.10,.165,.130,.094),(-.06,.140,.112,.078),(-.18,.090,.075,.052),(-.31,.045,.042,.024)],FC(0x9a5a1a,0xf0a830,0xffe8a0,lambda co,n,c:c*(.80 if (math.sin(co.z*52)+math.cos(co.y*52))>.95 else 1.03)),DT(0xf07a2a),[[(0,.150,.18),(0,.250,.10),(0,.205,-.10),(0,.085,-.18)]],[[(0,-.095,-.06),(0,-.19,-.11),(0,-.07,-.20)]],[[(.075,-.06,.22),(.19,-.12,.12),(.13,-.15,.07),(.07,-.09,.15)]],TL(.165))
reg('fry',[(.50,.010,.010,.008),(.38,.042,.050,.026),(.14,.058,.074,.034),(-.18,.036,.044,.022),(-.32,.018,.018,.010)],FC(0x2a5a8a,0xc8e0f0,0xffffff),DT(0x9ac0d8),[[(0,.056,.05),(0,.105,-.02),(0,.040,-.09)]],[],[],TL(.105),ey=(.020,.014,.38),er=.020,seg=6)
reg('tang',[(.50,.018,.018,.012),(.42,.080,.075,.034),(.26,.185,.170,.052),(.06,.215,.205,.056),(-.10,.165,.155,.044),(-.18,.105,.100,.032),(-.30,.040,.038,.016)],FC(0x1a2a9a,0x2a6af0,0x3a8aff,lambda co,n,c:lerp(c,C(0x101038),.85) if abs(co.y-.05-.10*math.sin(co.z*7))<.028 and -.14<co.z<.34 else c),DT(0x1a2a8a),[[(0,.19,.26),(0,.275,.05),(0,.215,-.14),(0,.09,-.18)]],[[(0,-.17,.24),(0,-.255,.02),(0,-.20,-.14),(0,-.085,-.18)]],[[(.05,-.02,.20),(.14,-.03,.10),(.12,-.09,.09)]],[[(0,.036,-.29),(0,.15,-.48),(0,.05,-.44),(0,-.05,-.44),(0,-.15,-.48),(0,-.036,-.29)]],ey=(.040,.045,.36),er=.024)
reg('angel',[(.50,.022,.022,.012),(.40,.12,.11,.030),(.22,.25,.24,.042),(.04,.29,.28,.044),(-.10,.22,.21,.034),(-.18,.13,.125,.026),(-.28,.045,.045,.014)],FC(0xf0c030,0xffe060,0xfff0a0,lambda co,n,c:C(0x20202c) if (.10<co.z<.18 or -.10<co.z<-.02) else (C(0xffffff) if .18<=co.z<.215 or -.02<=co.z<.012 else c)),DT(0xf0a020),[[(0,.26,.14),(0,.50,-.14),(0,.40,-.16),(0,.15,-.16)]],[[(0,-.25,.12),(0,-.48,-.14),(0,-.38,-.16),(0,-.145,-.16)]],[[(.042,-.04,.20),(.13,-.06,.10),(.10,-.11,.10)]],[[(0,.042,-.27),(0,.12,-.44),(0,-.12,-.44),(0,-.042,-.27)]],ey=(.034,.05,.35),er=.026)
reg('bream',[(.50,.016,.016,.012),(.42,.080,.060,.040),(.26,.165,.120,.060),(.08,.180,.140,.062),(-.08,.135,.110,.050),(-.18,.090,.075,.036),(-.31,.036,.034,.018)],FC(0xc85a6a,0xf0a0a8,0xffe8e8,lambda co,n,c:lerp(c,C(0x6ad0f0),.55) if noise(V3(co.x*40,co.y*46,co.z*40),2)>.42 and co.y>0 else c),DT(0xe86a7a),[[(0,.165,.22),(0,.255,.12),(0,.20,-.08),(0,.085,-.16)]],[[(0,-.10,-.04),(0,-.18,-.09),(0,-.07,-.19)]],[[(.055,-.04,.22),(.17,-.10,.08),(.09,-.10,.12)]],TL(.150))
reg('clown',[(.50,.024,.024,.022),(.40,.090,.080,.054),(.22,.135,.125,.072),(.04,.135,.130,.070),(-.10,.105,.100,.054),(-.18,.080,.076,.042),(-.30,.050,.048,.022)],FC(0xf06a1a,0xff8a2a,0xffa84a,lambda co,n,c:C(0xffffff) if (.20<co.z<.29 or -.05<co.z<.03) else (C(0x20181c) if (.185<co.z<.305 or -.065<co.z<.045) else c)),DT(0xf07a1a),[[(0,.12,.20),(0,.20,.06),(0,.19,-.08),(0,.09,-.17)]],[[(0,-.115,.02),(0,-.19,-.08),(0,-.08,-.18)]],[[(.066,-.02,.20),(.17,.01,.08),(.15,-.10,.08)]],[[(0,.046,-.29),(0,.10,-.42),(0,.06,-.49),(0,-.06,-.49),(0,-.10,-.42),(0,-.046,-.29)]],ey=(.050,.035,.37),er=.026)
reg('tuna',[(.50,.010,.010,.010),(.40,.055,.050,.045),(.24,.105,.100,.075),(.06,.120,.120,.082),(-.08,.095,.100,.064),(-.18,.066,.070,.044),(-.36,.018,.018,.022)],FC(0x1a2a4a,0x6a8ab0,0xf0f6ff),DT(0x2a3a5a),[[(0,.112,.10),(0,.215,.03),(0,.100,-.04)],[(0,.080,-.12),(0,.16,-.17),(0,.050,-.20)]],[[(0,-.090,-.10),(0,-.175,-.17),(0,-.055,-.19)]],[[(.072,.0,.22),(.13,-.03,.02),(.074,-.03,.14)]],[[(0,.018,-.35),(0,.185,-.50),(0,.02,-.425),(0,-.02,-.425),(0,-.185,-.50),(0,-.018,-.35)]],ey=(.042,.020,.38),er=.020)
reg('puffer',[(.50,.030,.030,.034),(.42,.110,.105,.105),(.26,.175,.180,.165),(.06,.185,.195,.175),(-.10,.130,.135,.120),(-.18,.090,.092,.080),(-.32,.036,.036,.026)],FC(0xa8882a,0xf0d060,0xffffff,lambda co,n,c:c*(.45 if noise(V3(co.x*24,co.y*24,co.z*24),3)>.40 and co.y>-.04 else 1)),DT(0xe0b040),[[(0,.12,-.10),(0,.20,-.18),(0,.06,-.22)]],[[(0,-.12,-.10),(0,-.19,-.18),(0,-.06,-.22)]],[[(.155,-.01,.12),(.26,.04,.02),(.25,-.08,.01),(.14,-.05,.06)]],[[(0,.034,-.31),(0,.085,-.44),(0,-.085,-.44),(0,-.034,-.31)]],ey=(.105,.075,.37),er=.036)
reg('shark',[(.50,.020,.012,.026),(.42,.052,.036,.056),(.30,.086,.062,.080),(.12,.108,.082,.090),(-.04,.092,.072,.072),(-.18,.062,.050,.046),(-.38,.020,.018,.016)],FC(0x3a4a5a,0x7a8e9c,0xf4f8f8),DT(0x465666),[[(0,.098,.12),(0,.250,-.02),(0,.225,-.05),(0,.082,-.06)]],[[(0,-.05,-.12),(0,-.105,-.18),(0,-.045,-.19)]],[[(.078,-.02,.20),(.275,-.09,.02),(.235,-.09,.0),(.080,-.03,.06)]],[[(0,.018,-.37),(0,.235,-.56),(0,.165,-.52),(0,.02,-.445),(0,-.115,-.50),(0,-.018,-.37)]],ey=(.054,.018,.38),er=.013)
reg('eel',[(.50,.016,.014,.016),(.42,.034,.030,.030),(.30,.040,.036,.032),(.10,.040,.036,.030),(-.05,.038,.034,.028),(-.18,.034,.030,.024),(-.50,.010,.010,.006)],FC(0x2a3a24,0x5a6a3a,0xd8d0a0),DT(0x3a4a2a),[[(0,.036,.22),(0,.075,.10),(0,.072,-.10),(0,.034,-.18)]],[],[[(.028,-.01,.36),(.075,-.02,.30),(.030,-.02,.31)]],[[(0,.030,-.18),(0,.060,-.34),(0,.0,-.54),(0,-.052,-.34),(0,-.026,-.18)]],ey=(.024,.014,.42),er=.011,seg=8)
def _mk(n,k):
    def f():a,kw=_F[n];return fish(n,*a,**{**kw,'parts':(k,)})
    f.__name__='fi_'+n+('_t' if k=='t' else '');f.__module__='p_sea';return f
for _n in list(_F):
    for _k in 'bt':g=_mk(_n,_k);globals()[g.__name__]=g
def _ray(n,U,hx):       # a ray: 1 across, the nose to +z; the wings (fi_ray_w) are hung at x .09, and beat
    m=SM(n,.1,.3);V=[(.36,.0),(.26,.24),(.12,.55),(-.06,.86),(-.20,1.0),(-.28,.86),(-.33,.5),(-.36,.18)]
    def pt(u,z,w,s):x=.5*w*u;h=.060*(1-abs(u)**1.4)*math.sqrt(max(0,min(1,w*2)));return V3(x-hx,s*h*(1 if s>0 else .55)-(.012 if hx else 0),z-.10*u*u*(1 if z<.2 else .4))
    for s in(1,-1):m.loft([[pt(u,z,w,s) for u in U] for z,w in V],(lambda co,n,t:lerp(C(0x3a4a5a),C(0x8aa0a8),sstep(-.2,.6,noise(V3((co.x+hx)*9,co.z*9,1),2)+.2))*(1.5 if noise(V3((co.x+hx)*16,co.z*16,4),1)>.42 else 1)) if s>0 else flat3(0xf0ece0),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(0,s,0))
    return m
def fi_ray():
    m=_ray('fi_ray',[-.20,-.10,0,.10,.20],0);m.tube([V3(0,.01,-.34),V3(.01,.015,-.62),V3(0,.02,-.95)],lambda u:.018*(1-.85*u),5,GP(0x3a4a5a,0x7a8a90),angle=60);[ball(m,.020,flat3(0xf0e0a0),M=TR(s*.055,.062,.20),seg=7,rows=4) or ball(m,.012,flat3(0x101018),M=TR(s*.063,.070,.208),seg=5,rows=3) for s in(-1,1)];return m
def fi_ray_w():return _ray('fi_ray_w',[.18,.34,.52,.76,1],.09)
def fi_turtle():       # a turtle without its flippers: 1 long
    m=SM('fi_turtle',.12,.4);m.lathe([(.40*math.sin(math.pi*.5*i/7),.19*math.cos(math.pi*.5*i/7)) for i in range(8)][::-1],18,lambda co,n,t:lerp(C(0x3a5a2a),C(0xa8c060),sstep(-.1,.5,math.cos(co.x*20)*math.cos(co.z*17)))*(lerp(.7,1.1,sstep(-.3,.9,n.y))),M=Matrix.Diagonal((.88,1,1.05,1)),caps=False,angle=50);m.lathe([(0,-.06),(.32,-.05),(.40,0)],18,flat3(0xe8dca0),M=Matrix.Diagonal((.88,1,1.05,1)),caps=False,angle=50);orient(m.parts[-1][0],V3(0,-1,0))
    m.tube([V3(0,.02,.38),V3(0,.05,.50),V3(0,.06,.60)],lambda u:(.075,.082,.05)[min(2,int(u*2.99))],9,GP(0x5a7a3a,0xb0c878),angle=60);eye(m,.050,.085,.555,.020);[fin(m,[(s*.20,-.02,-.36),(s*.34,-.03,-.52),(s*.26,-.03,-.56),(s*.12,-.02,-.42)],GP(0x5a7a3a,0xa8c070)) for s in(-1,1)];return m
def fi_flip():       # its left front flipper, hung at 0
    m=SM('fi_flip',.1,.3);P=[(0,0,.07),(.18,0,.09),(.36,-.01,.0),(.50,-.02,-.16),(.44,-.02,-.17),(.26,-.01,-.09),(0,0,-.08)];m.mesh([V3(x,y+.012,z) for x,y,z in P]+[V3(x,y-.012,z) for x,y,z in P],[tuple(range(7))[::-1],tuple(range(7,14))]+[(i,(i+1)%7,7+(i+1)%7,7+i) for i in range(7)],GP(0x5a7a3a,0xb0c878),angle=30);return m
def fi_jelly():       # a bell of jelly, .5 across; what hangs from it stirs. It shines a little
    m=SM('fi_jelly',.1,.3);gl=lambda co,n,t:lerp(C(0xc87ae0),C(0xffe8ff),sstep(-.4,.9,n.y+.25*math.sin(math.atan2(co.x,co.z)*8)));glow(m,m.lathe([(.25*math.sin(math.pi*.56*i/8),.20*math.cos(math.pi*.56*i/8)) for i in range(9)],16,gl,caps=False,angle=70));orient(m.parts[-1][0],V3(0,1,0));m.lathe([(.235*math.sin(math.pi*.56*i/6),.17*math.cos(math.pi*.56*i/6)) for i in range(7)],16,flat3(0xa85ac0),caps=False,angle=70,ao=0);orient(m.parts[-1][0],V3(0,-1,0))
    for i in range(9):a=TAU*i/9;r=.21 if i%2 else .10;L=.62 if i%2 else .85;sway(m,m.tube([V3(r*math.sin(a),-.01,r*math.cos(a)),V3(r*.9*math.sin(a+.3),-L*.4,r*.9*math.cos(a+.3)),V3(r*1.1*math.sin(a),-L,r*1.1*math.cos(a))],lambda u:(.011 if i%2 else .022)*(1-.8*u),4,flat3(0xf0b8f8),angle=60,ao=0))
    return m
def fi_crab():
    m=SM('fi_crab',.1,.45);ball(m,.16,GP(0xa83a1a,0xff8a4a),M=TR(0,.13,0)@Matrix.Diagonal((1.35,.62,1,1)),seg=14,rows=8)
    for s in(-1,1):
        for i in range(3):a=.5+.55*i;tb(m,[(s*.16,.12,.06-.08*i),(s*.30,.20,.05-.12*i),(s*.40,.0,.06-.17*i)],lambda u:.020*(1-.5*u),0,5,2,GP(0xa83a1a,0xff8a4a))
        tb(m,[(s*.15,.13,.10),(s*.27,.17,.20),(s*.22,.16,.30)],.024,0,6,2,GP(0xa83a1a,0xff8a4a));ball(m,.062,GP(0xc0401a,0xffa060),M=TR(s*.20,.17,.345)@Matrix.Diagonal((.75,.7,1.25,1)),seg=9,rows=6);[tb(m,[(s*.055,.20,.13),(s*.06,.27,.15)],.010,0,4,1,GP(0xa83a1a,0xff8a4a))];ball(m,.022,flat3(0x101018),M=TR(s*.06,.285,.15),seg=6,rows=4)
    return m
def fi_horse():       # a seahorse, .5 tall
    m=SM('fi_horse',.08,.35);P=spline([V3(0,.42,.12),V3(0,.46,.03),V3(0,.40,-.04),V3(0,.26,.0),V3(0,.12,-.02),V3(0,.02,.04),V3(0,.03,.11),V3(0,.08,.10)],5);W=lambda u:lerp(.018,.062,sstep(0,.18,u)) if u<.42 else lerp(.062,.010,sstep(.42,1,u));m.tube(P,W,8,lambda co,n,t:lerp(C(0xd08a1a),C(0xffe070),.5+.5*math.sin(co.y*110)),angle=60);m.tube([V3(0,.42,.10),V3(0,.40,.19)],.014,6,GP(0xd08a1a,0xffe070),angle=60);eye(m,.036,.445,.06,.014);fin(m,[(0,.36,-.09),(0,.33,-.16),(0,.22,-.13),(0,.20,-.05)],DT(0xf0a030));return m
def sf_float():       # what floats at the end of a line
    m=SM('sf_float',.04,.4);m.lathe(edged([(0,-.055),(.032,-.040),(.042,0),(.030,.035),(.010,.055),(.007,.12),(0,.122)],[.0]),12,lambda co,n,t:C(0xe04030) if co.y>.0 else C(0xfaf4e8),caps=False,angle=60);return m
def twigs(m,p,d,L,r,n,rn,P,k=0):       # a branch that divides
    q=V3(*p)+V3(*d)*L;a=V3(rn.uniform(-.25,.25),0,rn.uniform(-.25,.25))*L;m.tube([V3(*p),(V3(*p)+q)/2+a*.4,q],lambda u:r*(1-.35*u),6 if k<2 else 5,P,angle=60)
    if n<=0:ball(m,r*.80,P,M=TR(*q),seg=5,rows=3);return
    for i in range(2 if k else 3):t=rn.random()*TAU if k==0 else None;s=V3(math.sin(i*2.1+k*1.3+rn.uniform(-.4,.4)),0,math.cos(i*2.1+k*1.3+rn.uniform(-.4,.4)));e=(V3(*d)*.75+s*.62+V3(0,.25,0)).normalized();twigs(m,q,e,L*rn.uniform(.68,.86),r*.70,n-1,rn,P,k+1)
def sf_redc():       # red coral
    m=SM('sf_redc',.15,.55);rn=random.Random(12);P=lambda co,n,t:lerp(C(0x8a1420),C(0xff6a5a),sstep(-.6,.9,n.y*.6+n.z*.3+1.2*co.y-.2))*(1+.12*noise(V3(co.x*20,co.y*20,co.z*20),1));twigs(m,(0,-.04,0),(0,1,0),.17,.034,3,rn,P);[tb(m,[(0,.0,0),(.10*math.sin(a),-.03,.10*math.cos(a))],lambda u:.030*(1-.5*u),0,5,1,P) for a in(.3,2.2,4.4)];return m
# ---------------------------------------------------------------- the chapel of Dunmere, sixty years under the lake
def RKW(c,a=.60,b=1.12):       # stone that has been under water: green towards the top of every block, dark below
    A,B,G=C(c)*a,C(c)*b,C(0x5e7a3e);return tag(lambda co,n,t:lerp(lerp(A,B,sstep(-.7,.9,n.y*.7+n.z*.2+.25)),G,.55*sstep(.25,.85,n.y+.35*noise(V3(co.x*1.3,co.y*1.3,co.z*1.3),2)))*(1+.14*noise(V3(co.x*3,co.y*3,co.z*3),1)),8)
def rwall(m,x0,z0,x1,z1,H,th,holes,c,rn,rows=.46,w=.84,y0=-.15):       # a wall with a ragged head. H(u) how high at u 0..1; holes: [(u0,u1,y0,y1)]
    L=math.hypot(x1-x0,z1-z0);n=max(1,round(L/w));a=math.atan2(x1-x0,z1-z0)-math.pi/2;P=[RKW(vr(c,.10)) for _ in range(5)]
    for i in range(n):
        u=(i+.5)/n;h=H(u)+rn.uniform(-.16,.16);k=0;y=y0
        while y<h:
            hh=rows*rn.uniform(.92,1.06);top=min(y+hh,h+.12);mid=(y+top)/2
            if not any(a0<u<a1 and b0<mid<b1 for a0,a1,b0,b1 in holes):
                off=(.5 if k%2 else 0)*L/n*.5;ux=min(max((i+.5)*L/n+off-(L/n*.25 if k%2 else 0),L/n*.4),L-L/n*.4);m.box((L/n*.985,(top-y)*.97,th*rn.uniform(.94,1.05)),P[rn.randint(0,4)],bevel=0,M=TR(lerp(x0,x1,ux/L),mid,lerp(z0,z1,ux/L))@RY(a)@RZ(rn.uniform(-.012,.012)))
            y+=hh;k+=1
def garch(m,x,z,ry,w,h,th,c,rn,n=9,y=0):       # a pointed arch of wedge stones, w across inside, springing at y+h
    P=RKW(c)
    for s in(-1,1):
        for i in range(n):
            u0,u1=i/n,(i+1)/n;f=lambda u:(s*(w/2)*(1-u)**.62 if u<1 else 0.0,h+(w*.86)*math.sin(u*math.pi/2)**.9);(ax,ay),(bx,by)=f(u0),f(u1);d=V3(bx-ax,by-ay,0);l=d.length;an=math.atan2(d.y,d.x);m.box((l*1.02,.26,th*1.10),P,bevel=0,M=TR(x,y,z)@RY(ry)@TR((ax+bx)/2+math.sin(an)*(-.13 if s>0 else .13)*(1 if s>0 else -1)*(-1),(ay+by)/2+abs(math.cos(an))*.13,0)@RZ(an))
def sf_chapel():       # the nave lies along z, the door at +z; 6.4 m wide and 10 m long. What stands in it is put there by drowned.js
    m=SM('sf_chapel',.6,.68);rn=random.Random(61);S=0x9a9c8c;W,D=3.2,5.0
    for i in range(7):
        for j in range(10):
            if (i,j) in((1,6),(4,2),(5,7),(0,9)):continue
            m.box((.94,.16,.94),RKW(vr(0x8c8e80,.10)),bevel=0,M=TR(-W+.05+(i+.5)*.90,-.03+rn.uniform(-.03,.02),-D+(j+.5))@RX(rn.uniform(-.02,.02))@RZ(rn.uniform(-.02,.02)))
    win=lambda c:(c-.055,c+.055,.95,2.35)
    rwall(m,-W,-D,-W,D,lambda u:3.35-1.0*sstep(.45,.62,u)*(1-sstep(.78,.92,u)),.52,[win(.20),win(.46),win(.72)],S,rn);rwall(m,W,-D,W,D,lambda u:3.3-2.2*sstep(.30,.45,u)*(1-sstep(.70,.86,u)),.52,[win(.20),win(.72)],S,rn)
    rwall(m,-W,-D,W,-D,lambda u:3.5+.9*(1-abs(u-.5)*2)-1.4*sstep(.55,.95,u),.55,[(.40,.60,1.75,2.95)],S,rn);rwall(m,-W,D,W,D,lambda u:3.3+1.15*max(0,1-abs(u-.5)*2.6),.58,[(.36,.64,-1,2.30),(.42,.58,2.2,2.95),(.44,.56,3.6,4.6)],S,rn)
    garch(m,0,D,0,1.62,1.62,.60,0xa8aa98,rn,6);garch(m,0,-D,0,1.25,1.95,.58,0xa8aa98,rn,5)
    for u in(.20,.46,.72):garch(m,-W,-D+u*2*D,math.pi/2,.96,1.80,.54,0xa8aa98,rn,4);u!=.46 and garch(m,W,-D+u*2*D,math.pi/2,.96,1.80,.54,0xa8aa98,rn,4)
    for s in(-1,1):       # the bell-cote: two piers and an arch, and nothing in it
        m.box((.42,1.0,.50),RKW(S),bevel=0,M=TR(s*.62,4.55,D));[m.box((.55,1.5,.55),RKW(vr(S,.08)),bevel=0,M=TR(s*(W+.45),.6,z)) for z in(-D+.2,0,D-.2)]
    garch(m,0,D,0,.86,.55,.46,0xa8aa98,rn,4,y=4.45);T=TM(0x4e4636)
    for p0,p1,r in(((-3.0,2.9,-1.2),(1.7,.10,.9),.13),((2.9,1.6,1.6),(-1.4,.12,2.9),.12),((-2.6,.18,3.6),(.4,.14,4.0),.10)):d=V3(*p1)-V3(*p0);q=V3(0,0,1).rotation_difference(d.normalized()).to_matrix().to_4x4();m.box((r*1.7,r*1.9,d.length),T,bevel=.02,segs=1,M=TR(*((V3(*p0)+V3(*p1))/2))@q)
    for (x,y,z,n) in((-W,3.3,-3.4,6),(-W,2.6,1.2,5),(W,3.2,-3.6,6),(W,1.2,.2,6),(0,4.2,-D,5),(-1.9,3.4,D,6),(2.1,3.4,D,5),(-W,3.2,4.2,4),(1.4,.1,-1.6,5),(-2.4,.1,2.3,6)):weedy(m,x,y,z,n,1.25,int(abs(x*7+z*3+y)*9))
    for (x,z,s) in((2.2,.6,.5),(1.7,1.4,.36),(2.5,1.9,.42),(4.3,.4,.55),(4.0,1.5,.4),(-1.2,-3.0,.3)):m.box((s*1.3,s*.8,s),RKW(vr(S,.12)),bevel=0,M=TR(x,s*.30,z)@RY(x*3+z)@RX(.2)@RZ(.15))
    return m
def sf_bell():       # the bell, on its side in the mud; the mouth to +z
    m=SM('sf_bell',.25,.6);R=.46;H=.86;P=lambda co,n,t:lerp(lerp(C(0x2a4a3c),C(0x7ab89a),sstep(-.6,.9,n.y*.8+n.x*.2)),C(0x9a7a3a),.55*sstep(.28,.55,noise(V3(co.x*5,co.y*5,co.z*5),2)))*(1+.12*noise(V3(co.x*14,co.y*14,co.z*14),1));pr=[(0,H),(.10,H-.005),(.20,H-.03),(.235,H-.08),(.25,H-.20),(.27,H*.55),(.31,H*.34),(.39,H*.14),(.455,.03),(.46,0),(.42,.0),(.36,H*.15),(.27,H*.36),(.22,H*.62),(.19,H*.86),(0,H*.88)]
    M=TR(0,.40,-.34)@RX(math.pi/2-.20)@RY(.35);m.lathe(pr,26,P,M=M@TR(0,0,0)@RX(math.pi)@TR(0,-H*.5-.2,0),caps=False,angle=40)
    for y,r in((H*.80,.243),(H*.77,.246),(H*.30,.328),(H*.27,.340)):m.lathe([(r,y),(r+.012,y+.008),(r,y+.016)],26,P,M=M@RX(math.pi)@TR(0,-H*.5-.2,0),caps=False,angle=30)
    m.tube([M@RX(math.pi)@TR(0,-H*.5-.2,0)@V3(.09*math.cos(q),H+.10*math.sin(q),0) for q in[math.pi*k/8 for k in range(9)]],.028,6,P,angle=60);ball(m,.075,P,M=TR(.05,.16,.12),seg=9,rows=6);weedy(m,-.12,.62,-.2,5,.7,4);weedy(m,.4,.0,.2,5,.9,7);return m
# ---------------------------------------------------------------- the Merry Gull, in two halves
def hull(m,Z0,Z1,nz,col,rn,gone,W=2.15,K=2.5,Lh=13.0,SH=.5):       # the skin of a ship between Z0 and Z1 of her length (0 the stern, 1 the bow), seen from both sides; gone(z,a): what is not there any more
    na=14
    def pt(z,a,o=0):       # a -1 port gunwale .. 1 starboard
        w=W*(1-max(0,(z-.45)/.55)**2.3)*(.80+.20*sstep(0,.25,z))-o;k=K*(1-.55*max(0,(z-.72)/.28)**1.8)*(.86+.14*sstep(0,.2,z))-o;sh=.55*(abs(z-.42)/.58)**2*(1.5 if z>.42 else 1.0);q=a*math.pi/2;return V3(max(.02,w)*math.copysign(abs(math.sin(q))**.72,q),sh*(1-math.cos(q)**2)-k*math.cos(q)**.80,(z-SH)*Lh)
    for side in(0,1):
        V=[];F=[];Z=[lerp(Z0,Z1,i/nz) for i in range(nz+1)];Aa=[-1+2*j/na for j in range(na+1)]
        for z in Z:V+=[pt(z,a,.10*side) for a in Aa]
        for i in range(nz):
            for j in range(na):
                if gone((Z[i]+Z[i+1])/2,(Aa[j]+Aa[j+1])/2):continue
                q=(i*(na+1)+j,i*(na+1)+j+1,(i+1)*(na+1)+j+1,(i+1)*(na+1)+j);F.append(q if side else q[::-1])
        A,B=C(col)*.55,C(col)*1.15;m.mesh(V,F,tag(lambda co,n,t:lerp(lerp(A,B,sstep(-.6,.9,n.y*.5+n.z*.2+.3)),C(0x5a7238),.5*sstep(.15,.6,noise(V3(co.x*.9,co.y*.9,co.z*.9),2)))*(.72 if math.sin(co.y*13+co.x*2)>.93 else 1),1),angle=50)
    for i in range(int((Z1-Z0)*Lh/.85)+1):       # the ribs, which stand up where the planks are gone
        z=lerp(Z0+.01,Z1-.02,i/max(1,int((Z1-Z0)*Lh/.85)));m.tube([pt(z,a,.16)+V3(0,.12 if abs(a)>.9 else 0,0) for a in[-1+2*j/10 for j in range(11)]],.075,5,TM(vr(0x5a4c38,.1)),angle=60)
    m.tube([pt(lerp(Z0,Z1,i/8),0,-.06) for i in range(9)],.13,6,TM(0x4a3e2e),angle=60)
    for s in(-1,1):
        rail=[pt(lerp(Z0,Z1,i/9),s,-.03)+V3(0,.05,0) for i in range(10) if not gone(lerp(Z0,Z1,i/9),s*.95)]
        if len(rail)>2:m.tube(rail,.085,5,TM(0x6a5a40),angle=60)
    return pt
def sf_bow():       # the fore half: the bow to +z, 6.6 m, lying over on her side
    m=SM('sf_bow',.7,.68);rn=random.Random(8);rag=[rn.uniform(-.05,.05) for _ in range(20)];gone=lambda z,a:z<.52+rag[int((a+1)*9)] or (.66<z<.76 and .30<a<.68);pt=hull(m,.46,1.0,11,0x6a5a44,rn,gone,SH=.72);T=TM
    for i in range(5):z=.60+.07*i;w=pt(z,.95).x;m.box((w*2*.96,.07,.80),T(vr(0x6e5e46,.12)),bevel=.01,segs=1,M=TR(0,-.55,(z-.72)*13.0)) if i not in(1,) else None
    b=pt(1.0,.9);tb(m,[(0,b.y+.1,b.z-.3),(0,b.y+.75,b.z+1.0),(0,b.y+1.25,b.z+2.2)],lambda u:.13*(1-.4*u),0,7,3,T(0x5a4c38))
    G=GP(0x9a9a88,0xf0ecd8);B=TR(0,b.y-.15,b.z+.32);ball(m,.24,G,M=B@Matrix.Diagonal((.75,.9,1.35,1)),seg=12,rows=8);ball(m,.15,G,M=B@TR(0,.26,.28),seg=10,rows=7);m.lathe([(.055,0),(.03,.10),(.0,.17)],7,GP(0xa86a1a,0xf0b040),M=B@TR(0,.25,.40)@RX(math.pi/2-.05),caps=False,angle=40)       # a gull, with its wings laid back along the bows
    for s in(-1,1):fin(m,[tuple(B@V3(s*.16,.08,.10)),tuple(B@V3(s*.42,.26,-.30)),tuple(B@V3(s*.62,.20,-1.05)),tuple(B@V3(s*.40,-.02,-.75))],G,.03);ball(m,.022,flat3(0x181818),M=B@TR(s*.10,.31,.38),seg=6,rows=4)
    tb(m,[(-1.0,-.4,-1.6),(-1.7,.8,-2.2),(-2.6,1.9,-3.0)],lambda u:.17*(1-.25*u),0,8,3,T(0x5a4c38));[weedy(m,x,y,z,5,1.2,i) for i,(x,y,z) in enumerate(((1.4,.2,.2),(-1.5,.1,1.4),(.9,.3,2.2),(-1.2,.0,-1.8)))]
    m.parts=[(ob,*r) for ob,*r in m.parts];R_=TR(0,1.45,0)@RZ(.62)@RX(.10)
    for ob,*_ in m.parts:
        for v in ob.data.vertices:v.co=R_@v.co
    return m
def sf_stern():       # the after half: the stern to -z, with the cabin and her name board
    m=SM('sf_stern',.7,.68);rn=random.Random(9);rag=[rn.uniform(-.06,.05) for _ in range(20)];gone=lambda z,a:z>.47+rag[int((a+1)*9)] or (.24<z<.36 and -.72<a<-.36);pt=hull(m,.02,.54,11,0x66563f,rn,gone,SH=.27);T=TM;zb=(.02-.27)*13.0;w=pt(.02,1).x
    for i in range(7):y=-1.55+.42*i;ww=w*(.55+.45*min(1,(i+.6)/3.2))+(.14 if i>4 else 0);m.box((ww*2,.40,.12),T(vr(0x6a5a42,.12)),bevel=.012,segs=1,M=TR(0,y,zb-.04)) if i not in(4,) else [m.box((.42,.40,.12),T(0x6a5a42),bevel=.012,segs=1,M=TR(x,y,zb-.04)) for x in(-ww+.2,0,ww-.2)]
    m.box((w*1.75,.36,.07),GP(0x6a5a30,0xd8c078),bevel=.02,segs=1,M=TR(0,1.45,zb-.12));[m.box((.05,.20,.03),flat3(0x3a2c18),bevel=0,M=TR(-1.25+.21*i,1.45,zb-.165)@RZ((.0,.35,-.3,.0,.2)[i%5])) for i in range(13) if i!=5]
    tb(m,[(0,-1.9,zb-.3),(0,-.6,zb-.36),(0,.6,zb-.28)],.10,0,6,3,T(0x4a3e2e));m.box((.08,1.4,.62),T(0x54462f),bevel=.02,segs=1,M=TR(0,-1.25,zb-.62)@RY(.4))
    for i in range(6):z=.05+.065*i;ww=pt(z,.95).x;m.box((ww*1.92,.07,.80),T(vr(0x6e5e46,.12)),bevel=.01,segs=1,M=TR(0,.30,(z-.27)*13.0)) if i not in(4,) else None
    for s in(-1,1):[tb(m,[(s*(pt(z,.95).x-.1),.30,(z-.27)*13),(s*(pt(z,.95).x-.1),1.15,(z-.27)*13)],.045,0,5,1,T(0x5a4c38)) for z in(.04,.14,.24)]
    m.lathe([(.05,-.16),(.07,-.16),(.07,.16),(.05,.16)],10,T(0x5a4c38),M=TR(0,1.05,zb+1.2)@RX(math.pi/2),caps=False);[tb(m,[(0,1.05,zb+1.2),(.62*math.cos(a),1.05+.62*math.sin(a),zb+1.2)],.024,0,5,1,T(0x6a5a40)) for a in[TAU*i/8+.2 for i in range(8) if i!=3]];m.tube([V3(.46*math.cos(TAU*i/20),1.05+.46*math.sin(TAU*i/20),zb+1.2) for i in range(21)],.034,5,T(0x6a5a40),angle=60)       # the wheel
    tb(m,[(0,-.2,1.3),(.5,1.6,1.7),(1.3,2.9,2.5)],lambda u:.18*(1-.2*u),0,8,3,T(0x5a4c38));[weedy(m,x,y,z,5,1.2,i+20) for i,(x,y,z) in enumerate(((1.5,.9,-1.0),(-1.5,.9,-2.2),(.6,.4,.8),(-1.3,.3,1.2)))];R_=TR(0,1.75,0)@RZ(-.30)@RX(-.07)
    for ob,*_ in m.parts:
        for v in ob.data.vertices:v.co=R_@v.co
    return m
def _stone(n,k):       # a headstone that has been under water for sixty years
    m=SM(n,.12,.6);S=RKW(0x9a9c90,.62,1.14)
    if k==0:m.box((.62,.80,.13),S,bevel=.03,segs=1,M=TR(0,.36,0));m.lathe([(0,-.065),(.31,-.065),(.31,.065),(0,.065)],16,S,M=TR(0,.76,0)@RX(math.pi/2),caps=False,angle=40);[m.box((.36,.018,.01),flat3(0x4a5248),bevel=0,M=TR(0,.72-.09*i,.07)) for i in range(4)]
    if k==1:m.box((.17,1.05,.14),S,bevel=.03,segs=1,M=TR(0,.50,0));m.box((.62,.16,.13),S,bevel=.03,segs=1,M=TR(0,.72,0));m.box((.42,.16,.30),S,bevel=.03,segs=1,M=TR(0,.05,0))
    if k==2:m.box((.44,.46,.12),S,bevel=.03,segs=1,M=TR(0,.20,0)@RZ(.02));m.box((.24,.014,.01),flat3(0x4a5248),bevel=0,M=TR(0,.32,.064));[ball(m,.045,GP(0xa8a89a,0xf4f2e4),M=TR(.34*math.sin(a),.015,.34*math.cos(a)+.25)@Matrix.Diagonal((1.2,.6,1,1)),seg=6,rows=4) for a in[TAU*i/11 for i in range(11)]]
    weedy(m,.22,.02,.05,4,.7,k+3);return m
def sf_stone0():return _stone('sf_stone0',0)
def sf_stone1():return _stone('sf_stone1',1)
def sf_stone2():return _stone('sf_stone2',2)
def sf_mast():       # the mast of the Merry Gull: seventeen metres, and the last of it stands out of the water
    m=SM('sf_mast',1.2,.6);T=TM;rn=random.Random(4);P=[(0,-.4,0),(.22,4,.05),(.5,8.5,.12),(.85,13,.2),(1.18,17,.28)];tb(m,P,lambda u:.23*(1-.52*u),0,9,4,lambda co,n,t:lerp(C(0x3c4a34),C(0x7a6a50),sstep(9,15.5,co.y+.8*noise(co*2,3))))
    at=lambda y:(.07*y*(.75+.02*y)*.9,.0165*y);x,z=at(13.4);tb(m,[(x-2.5,12.7,z+.1),(x,13.4,z+.2),(x+2.9,14.35,z+.1)],lambda u:.10*(1-.5*abs(u-.45)),0,7,3,T(0x5a4c38));x2,z2=at(9.2);tb(m,[(x2-.1,9.2,z2+.2),(x2+1.5,8.6,z2+.3),(x2+2.5,7.4,z2+.2)],.075,0,6,3,T(0x4a4232))
    for i in range(3):y=12.9+.18*i;xx,zz=at(y);tb(m,[(xx+.19*math.cos(TAU*k/8),y,zz+.19*math.sin(TAU*k/8)) for k in range(9)],.03,0,4,1,flat3(0x8a7a5a))
    for (a,b,s) in(((x+2.8,14.3,z+.1),(x+2.0,9.8,z+.5),.4),((x-2.4,12.7,z+.1),(x-2.9,8.6,z-.3),.3),((x+.1,13.6,z+.2),(x+1.3,8.0,z-.9),.7)):tb(m,[a,((a[0]+b[0])/2+s,(a[1]+b[1])/2-.6,(a[2]+b[2])/2),b],.022,0,4,4,flat3(0x8a7c5c))
    # what is left of the sail, and a scrap of red at the top
    SC=lambda co,n,t:lerp(C(0x7a8a6a),C(0xd8cfb4),sstep(10.5,13.8,co.y+.6*noise(co*3,2)))
    def cloth(g,p,nu,nv,seed):
        V=[g(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)];F=[]
        for j in range(nv):
            for i in range(nu):
                a=j*(nu+1)+i;F.append((a,a+1,a+nu+2,a+nu+1))
        n=len(V);w=nu+1;V2=V+[V3(v.x+.01,v.y,v.z+.028) for v in V];E=[(i,i+1) for i in range(nu)]+[(nv*w+i+1,nv*w+i) for i in range(nu)]+[((j+1)*w,j*w) for j in range(nv)]+[(j*w+nu,(j+1)*w+nu) for j in range(nv)];m.mesh(V2,F+[tuple(n+k for k in reversed(f)) for f in F]+[(b_,a_,n+a_,n+b_) for a_,b_ in E],p,angle=70)
    r=[rn.uniform(.45,1) for _ in range(9)];cloth(lambda u,v:V3(x+.4+2.2*u,13.5+.75*u-v*2.5*r[int(u*8)],z+.16+.22*math.sin(u*6+v*2)*v),SC,8,3,1)
    tx,tz=at(16.6);cloth(lambda u,v:V3(tx+.1+.95*u,16.75-.42*v*(1-.35*u)-.16*u*u,tz+.09*math.sin(u*5)),GP(0x7a2a20,0xc8503a),6,1,2);weedy(m,.05,1.5,.05,4,1.1,5);weedy(m,.3,6.5,.1,4,.9,6);weedy(m,at(11)[0],11,at(11)[1],3,.7,8);return m
