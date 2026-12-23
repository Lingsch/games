# The great structures of the home lands (Build 16.41): town walls and gates, the canyon's works, the Cinderlands and the jungle. Each
# stands where the plain one in js/places.js, saltplaces.js, west.js, east.js or south.js stood and is as big.
from p_town import *
import p_wild as PW
raw,stone,leafy,tuftg,vine,bole,frond=PW.raw,PW.stone,PW.leafy,PW.tuftg,PW.vine,PW.bole,PW.frond
def nocast(m,n):m.nocast=getattr(m,'nocast',set())|{p[0].name for p in m.parts[-n:]}
def BM(n,reach=.8,st=.62):m=M_(n);m.reach=reach;m.strength=st;return m
def courses(m,W,y0,y1,D,n,zone=0,c=None,X=None,joints=1,bev=.035,seed=1,both=1,per=1.25,foot=.10,jc=0x3c4150):       # a wall laid in courses, with its upright joints cut in both faces
    rn=random.Random(seed);H=(y1-y0)/n;V=[];F=[];X=X or I4;Z=zp(.60,1.14,.10,1.6)
    for i in range(n):
        y=y0+H*i;d=D+rn.uniform(-.03,.03)+(foot if i==0 else 0);q=rn.uniform(.93,1.06);P=(lambda co,nn,t,q=q:Z(co,nn,t)*q) if zone is not None else (lambda co,nn,t,q=q:C(c)*(Z(co,nn,t)*q));m.box((W,H-.012,d),P,bevel=bev,segs=1,M=X@TR(0,y+H/2,0),zone=zone)
        if joints:
            k=max(1,round(W/per))
            for j in range(k+1):
                x=-W/2+(j+(.5 if i%2 else 0))*W/k+rn.uniform(-.09,.09)
                if abs(x)>W/2-.18:continue
                for s in((1,-1) if both else(1,)):o=len(V);z=s*(d/2+.004);V+=[X@V3(x+u*.017,y+v*(H-.012)+(.03 if v==0 else -.03),z) for u,v in((-1,0),(1,0),(1,1),(-1,1))];F.append((o,o+1,o+2,o+3) if s>0 else (o+1,o,o+3,o+2))
    if V:raw(m,V,F,flat3(jc));nocast(m,1)
def rcourses(m,prof,n,zone=0,c=None,X=None,seg=20,seed=1,per=9,jc=0x3c4150):       # the same for a round tower: prof(u) is its radius
    rn=random.Random(seed);V=[];F=[];X=X or I4;Z=zp(.60,1.14,.10,1.6);y0,y1,R=prof;H=(y1-y0)/n
    for i in range(n):
        y=y0+H*i;r0,r1=R(i/n),R((i+1)/n);q=rn.uniform(.93,1.06);P=(lambda co,nn,t,q=q:Z(co,nn,t)*q) if zone is not None else (lambda co,nn,t,q=q:C(c)*(Z(co,nn,t)*q));e=.035
        m.lathe([(r0-e,y+.006),(r0,y+.006+e),(r1,y+H-.006-e),(r1-e,y+H-.006)],seg,P,M=X,zone=zone,caps=False,angle=32)
        for j in range(per):
            a=TAU*(j+(.5 if i%2 else 0))/per+rn.uniform(-.05,.05);o=len(V)
            for u,yy,r in((-1,y+.04,r0),(1,y+.04,r0),(1,y+H-.04,r1),(-1,y+H-.04,r1)):b=a+u*.017/r;V.append(X@V3((r+.008)*math.sin(b),yy,(r+.008)*math.cos(b)))
            F.append((o,o+1,o+2,o+3))
    raw(m,V,F,flat3(jc));nocast(m,1)
def merlons(m,W,n,y,h,D,z,zone=0,c=None,X=None,w=None,slit=1):
    X=X or I4;Z=zp(.62,1.16,.08,2);w=w or W/n*.56
    for i in range(n):
        x=-W/2+W/n*(i+.5);P=Z if zone is not None else (lambda co,nn,t:C(c)*Z(co,nn,t));m.box((w,h,D),P,bevel=.045,segs=1,M=X@TR(x,y+h/2,z),zone=zone);m.box((w+.10,.10,D+.10),P,bevel=.03,segs=1,M=X@TR(x,y+h+.05,z),zone=zone)
def slit(m,M,h=1.0,w=.13):m.box((w+.24,h+.26,.06),zp(.7,1.2),bevel=.03,segs=1,M=M,zone=0);m.box((w,h,.03),flat3(0x14161e),bevel=0,M=M@TR(0,0,.025),ao=0);m.box((w*2.6,.12,.03),flat3(0x14161e),bevel=0,M=M@TR(0,h*.10,.025),ao=0);nocast(m,3)
def wl_wall():      # 9.56 long, its foot at 0, outside to +z
    m=BM('wl_wall',1.0);W=9.56;courses(m,W,-.8,.55,2.05,1,seed=3,foot=.12);courses(m,W,.55,5.95,1.66,6,seed=5,foot=.0)
    m.box((W,.16,2.02),zp(.62,1.16,.08,2),bevel=.04,segs=1,M=TR(0,6.03,0),zone=0);m.box((W,.13,2.24),zp(.62,1.16,.08,2),bevel=.04,segs=1,M=TR(0,6.17,.05),zone=0)
    for i in range(13):m.box((.24,.34,.26),zp(.6,1.1),bevel=.04,segs=1,M=TR(-W/2+W/13*(i+.5),5.80,.95),zone=0)
    merlons(m,W,5,6.23,.78,.44,.90);m.box((W,.42,.24),zp(.62,1.16),bevel=.04,segs=1,M=TR(0,6.44,-.92),zone=0)
    for s in(-1,1):m.loft([[V3(s*2.55+x*w,y,z) for x,z in((-1,.80),(1,.80),(1,d),(-1,d))] for y,w,d in((-.8,.62,1.62),(.4,.60,1.56),(.52,.52,1.44),(3.9,.46,1.22),(4.7,.40,.84))],zp(.60,1.14,.10,1.6),angle=25,zone=0)
    slit(m,TR(0,3.2,.86));[slit(m,TR(x,3.2,-.86)@RY(math.pi),.7) for x in(-2.4,2.4)]
    for i,(x,z,s) in enumerate(((-4.1,1.20,.42),(1.1,1.25,.36),(3.9,-1.15,.40),(-1.6,-1.15,.34))):tuftg(m,x,z,s,i+2,y=0)
    rn=random.Random(8);V=[];F=[]                                              # ivy up one end of it
    for i in range(46):
        u=rn.random();x=3.9+rn.uniform(-.75,.75)*(1-.5*u);y=.1+4.4*u;L=rn.uniform(.16,.27);a=rn.uniform(-.8,.8);o=len(V);z=.86;V+=[V3(x,y,z),V3(x+L*.5*math.cos(a)+L*.3,y-L*.2,z+.05),V3(x+L*math.sin(a)*.4,y-L,z+.09),V3(x-L*.5*math.cos(a)-L*.1,y-L*.25,z+.05)];F.append((o,o+3,o+2,o+1))
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x2f6a34),C(0x86c458),((t*7)%10)/10)));return m
def wl_tower():     # a gate tower, 9 m to its eaves: 0 the stone, 1 the roof
    m=BM('wl_tower',1.0);R=lambda u:lerp(2.86,2.46,u);rcourses(m,(-.8,8.0,R),9,seed=4,per=10);rcourses(m,(8.0,9.0,lambda u:2.86),1,seed=6,per=11);m.lathe([(2.44,7.62),(2.92,8.02)],20,zp(.55,1.0),zone=0,caps=False,angle=40)
    for i in range(12):a=TAU*i/12;m.box((.30,.42,.40),zp(.6,1.1),bevel=.05,segs=1,M=RY(a)@TR(0,7.82,2.62),zone=0)
    for y,r in((.10,2.98),(4.35,2.72)):m.lathe([(r-.10,y-.10),(r,y-.05),(r,y+.05),(r-.10,y+.10)],20,zp(.7,1.22),zone=0,caps=False,angle=30)
    for a,y in((0,2.6),(math.pi,2.6),(1.1,5.8),(-1.1,5.8),(math.pi-.8,5.8),(math.pi+.8,5.8)):slit(m,RY(a)@TR(0,y,R((y+.8)/8.8)+.015),1.0)
    N=24
    for q in range(8):                                                       # the roof, laid in rows
        t0,t1=q/8,min(1,(q+1)/8+.035);f=lambda t:3.42*(1-t)**1.06+.02;y=lambda t:8.86+3.75*t;off=(q%2)*.5
        m.loft([[V3(f(t0)*math.sin(TAU*(i+off)/N),y(t0)-(.10 if i%2 else 0),f(t0)*math.cos(TAU*(i+off)/N)) for i in range(N)],[V3((f(t0)+.02)*math.sin(TAU*(i+off)/N),y(t0)+.08,(f(t0)+.02)*math.cos(TAU*(i+off)/N)) for i in range(N)],[V3(f(t1)*math.sin(TAU*(i+off)/N),y(t1)+.05,f(t1)*math.cos(TAU*(i+off)/N)) for i in range(N)]],lambda co,n,t,q=q:lerp(.62,1.14,sstep(-.6,.95,n.y*.8+n.z*.3))*(1.07 if t%2 else .91),caps=False,angle=26,zone=1)
    m.loft([[V3(r*math.sin(TAU*i/24),yy,r*math.cos(TAU*i/24)) for i in range(24)][::-1] for r,yy in((3.40,8.80),(2.70,8.98))],wd(0x5a3a26),caps=False,angle=40)
    finial(m,(0,12.55,0),.9);tb(m,[(0,13.4,0),(0,15.0,0)],.035,IR,6,1,irn());cloth(m,[[V3(.04+1.25*i/4,14.85-.52*j/2*(1-.55*i/4)-.10*math.sin(i*1.3)*0-.26*(i/4)*(.0),.10*math.sin(i*1.5)*(i/4)) for i in range(5)] for j in range(3)],0xffcf40);leafy(m,m.parts[-1][0]);leafy(m,m.parts[-2][0]);return m
def wl_lintel():    # over a gate, between towers 11 m apart: 7 m wide, the way under it 5.2 m high
    m=BM('wl_lintel',1.0);courses(m,7.6,5.3,7.25,1.74,2,seed=9,foot=0);n=13
    for i in range(n):a=math.pi*(i+.5)/n;r=3.35;M=TR(-r*math.cos(a)*1.0,2.98+r*.80*math.sin(a),0)@RZ(math.pi/2-a);m.box((.74,.62,1.92 if i!=n//2 else 2.08),zp(.62,1.18,.10,2),bevel=.05,segs=1,M=M,zone=0)
    m.box((7.4,.16,2.12),zp(.62,1.16),bevel=.04,segs=1,M=TR(0,7.33,0),zone=0);m.box((7.4,.13,2.34),zp(.62,1.16),bevel=.04,segs=1,M=TR(0,7.47,0),zone=0)
    for i in range(9):m.box((.24,.34,.26),zp(.6,1.1),bevel=.04,segs=1,M=TR(-3.4+.85*i,7.10,.98),zone=0);m.box((.24,.34,.26),zp(.6,1.1),bevel=.04,segs=1,M=TR(-3.4+.85*i,7.10,-.98),zone=0)
    for i in range(9):x=-2.6+.65*i;h=1.0-.10*abs(i-4)*.6;m.box((.11,h,.11),irn(),bevel=.012,segs=1,M=TR(x,5.05+.18-(abs(x)/3.35)**2*1.1,0));ro(m,[(.055,0),(.055,.02),(0,-.17)],(x,4.55+.18-(abs(x)/3.35)**2*1.1+.05*abs(i-4)*.6,0),IR,4,irn())
    return m
def wl_crest():m=BM('wl_crest',.8);[merlons(m,7.2,4,7.53,.75,.42,z) for z in(.94,-.94)];return m      # the teeth for a gate that has no roof of its own
def spike(m,M,H,r,seed=0,ba=0x5e4026,bb=0xa87e50):       # a sharpened log on M's y axis
    bole(m,[M@V3(0,0,0),M@V3(.03*(-1)**seed,H*.5,.02),M@V3(0,H-r*2.0,0)],r,r*.88,ba,bb,n=10,k=2,roots=0,flare=0,ridge=.05,seed=seed) if 'seed' in bole.__code__.co_varnames else bole(m,[M@V3(0,0,0),M@V3(.03*(-1)**seed,H*.5,.02),M@V3(0,H-r*2.0,0)],r,r*.88,ba,bb,n=10,k=2,roots=0,flare=0,ridge=.05)
    m.loft([[M@V3(q*math.cos(TAU*j/8),y,q*math.sin(TAU*j/8)) for j in range(8)] for q,y in((r*.86,H-r*2.1),(r*.80,H-r*1.8),(.012,H))],lambda co,n,q:C(0xd8b07a)*lerp(.66,1.12,sstep(-.6,.9,n.y+n.z*.4)),angle=22)
def lash(m,p,rx,rz,n=3,t=.034):[m.tube([V3(p[0]+rx*math.sin(a),p[1]+(i-(n-1)/2)*.075+.02*math.sin(a*2+i),p[2]+rz*math.cos(a)) for a in [TAU*k/16 for k in range(17)]],t,5,wd(0xc8a878),angle=60,ao=.6) for i in range(n)]
def wl_pale():      # the timber gate across a shut pass, facing +z: the palisade either side of a way 3.7 m wide, 18 m over all
    m=BM('wl_pale',.6);rn=random.Random(12)
    for s in(-1,1):
        spike(m,TR(s*2.18,-.4,0),6.35,.33,1);x=2.18+.72                                 # the gatepost and its row
        for i in range(5):spike(m,TR(s*x,-.4,rn.uniform(-.06,.06))@RZ(rn.uniform(-.02,.02)),5.3-.28*i+rn.uniform(-.15,.25),rn.uniform(.29,.34),i);x+=.67
        for y in(1.25,3.35):
            beam(m,(s*1.95,y,-.42),(s*(x-.2),y+.05,-.42),.20,TID);[lash(m,(s*u,y,-.10),.42,.44,2) for u in(2.18,3.57,4.91)]
        for i in range(4):                                                              # beyond it, stakes set leaning at whoever is coming
            X=TR(s*(x+.35+.72*i),-.35,-.55)@RZ(-s*.05*i)@RX(.52);spike(m,X,3.7-.22*i,.17,i+3)
        beam(m,(s*(x+.0),1.10,.18),(s*(x+2.9),.98,.18),.17,TID);[lash(m,(s*(x+.35+.72*i),1.07,.16),.23,.26,2,.026) for i in range(4)]
        for i,(u,z,a,b,d) in enumerate(((1.2,-.1,.62,.44,.5),(3.1,.55,.42,.30,.40),(4.6,-.5,.55,.40,.5),(5.9,.2,.5,.36,.42),(8.6,.0,.58,.42,.5))):stone(m,(s*(u+1.0),.05,z+(.1 if s>0 else -.05)),(a,b,d),(0x7e7c84,0xc4c4cc),i+(3 if s>0 else 9),RY(i),9,5)
        for i,(u,z) in enumerate(((2.75,.60),(4.2,.52),(6.4,.75),(8.3,.55))):tuftg(m,s*u,z,.34,i+(2 if s>0 else 7),y=.0)
    beam(m,(-2.75,5.25,0),(2.75,5.30,0),.30,TIM);[lash(m,(s*2.18,5.27,0),.40,.38,3) for s in(-1,1)]                       # the beam over the way
    lamp(m,(2.18,4.45,.62),s=1.7);beam(m,(2.18,5.02,.2),(2.18,5.02,.72),.09,TID)
    for s in(-1,1):cloth(m,[[V3(s*(.95+.42*(j/3-.5)*2)+.02*math.sin(i),5.05-.34*i,.20+.05*math.sin(i*1.3+j)) for j in range(4)] for i in range(6)],0x2f5aa8);leafy(m,m.parts[-1][0]);leafy(m,m.parts[-2][0])
    for i in range(5):x=-1.9+.95*i;beam(m,(x,5.40,0),(x+.02,5.95+.10*(i%2),0),.13,TID);m.loft([[V3(x+q*math.cos(TAU*j/6),y,q*math.sin(TAU*j/6)) for j in range(6)] for q,y in((.085,5.93+.10*(i%2)),(.01,6.2+.10*(i%2)))],wd(0xd8b07a),angle=22)
    return m
def wl_leaf():      # and its gate, 3.6 m by 3.9, the hinge at x -1.82
    m=BM('wl_leaf',.4);rn=random.Random(2);n=9;W=3.6
    for i in range(n):h=3.85+rn.uniform(-.08,.10);m.box((W/n-.018,h,.16),wd(vr(0x9a6c40,.10)),bevel=.02,segs=1,M=TR(-W/2+W/n*(i+.5),h/2+.06,0))
    for y in(.62,3.25):m.box((W-.05,.34,.12),wd(TID),bevel=.02,segs=1,M=TR(0,y,.13));m.box((W-.05,.34,.12),wd(TID),bevel=.02,segs=1,M=TR(0,y,-.13))
    L=math.hypot(W-.5,2.3);m.box((L,.26,.10),wd(TID),bevel=.02,segs=1,M=TR(0,1.93,-.13)@RZ(math.atan2(2.3,W-.5)))
    for y in(.62,3.25):m.box((1.7,.15,.05),irn(0x4a4a56,1.3),bevel=.012,segs=1,M=TR(-.95,y,.21));[nail(m,(x,y,.24),None,.045,0x5a5a68) for x in(-1.6,-1.1,-.6,-.25)];ro(m,[(.085,-.20),(.10,-.16),(.10,.16),(.085,.20)],(-1.80,y,.16),0x4a4a56,8,irn(0x4a4a56,1.3))
    for x in(-1.25,1.25):m.box((.16,.62,.09),irn(0x4a4a56,1.3),bevel=.012,segs=1,M=TR(x,1.95,.14));m.box((.16,.14,.34),irn(0x4a4a56,1.3),bevel=.012,segs=1,M=TR(x,1.72,.28));m.box((.16,.34,.07),irn(0x4a4a56,1.3),bevel=.012,segs=1,M=TR(x,1.86,.44))
    beam(m,(-1.98,1.92,.30),(1.98,1.92,.30),.26,TIM,.20)                                  # the bar
    m.box((.62,.80,.035),wd(0xe8dcb4,.8,1.1),bevel=.008,segs=1,M=TR(.62,2.72,.105)@RZ(-.05));[m.box((w,.035,.01),flat3(0x4a3a2a),bevel=0,M=TR(.60,y,.128)@RZ(-.05),ao=0) for w,y in((.42,2.97),(.46,2.87),(.40,2.77),(.44,2.67))];ro(m,[(.09,0),(.10,.012),(.07,.026),(0,.028)],(.66,2.46,.118),0,10,flat3(0xb8302a),RX(math.pi/2));[nail(m,(.62+s*.24,3.05-s*.012,.125),None,.022) for s in(-1,1)]
    m.tube([V3(1.42+.13*math.sin(a),1.30+.13*math.cos(a)-.13,.17) for a in [TAU*i/14 for i in range(15)]],.026,6,irn(0x6a6a74,1.3),angle=60);m.box((.13,.20,.05),irn(0x4a4a56,1.3),bevel=.01,segs=1,M=TR(1.42,1.30,.11));return m
def star_(m,M,r0,r1,n,h,c):       # a flat star of light on M's xy plane
    P=[V3((r1 if i%2 else r0)*math.sin(math.pi*i/n),(r1 if i%2 else r0)*math.cos(math.pi*i/n),0) for i in range(2*n)];V=[M@p for p in P]+[M@V3(0,0,h)];return PW.lit(m,raw(m,V,[((i+1)%(2*n),i,2*n) for i in range(2*n)] if h>=0 else [(i,(i+1)%(2*n),2*n) for i in range(2*n)],flat3(c)),253)
def wl_wayon():     # the Way On: two horns of old pale stone leaning together over a round floor, a star held between them. Seen from both sides
    m=BM('wl_wayon',.7);rn=random.Random(9);A,B=0x666e84,0xb8c0d2;G=0x7affc8;Z=lambda q=1.0:(lambda co,n,t:lerp(C(A),C(B),sstep(-.85,.95,n.y*.8+n.z*.22+.16*noise(co,1.7)))*(q*(1+.10*noise(co,5))))
    for r0,r1,y,n,ph in((2.35,3.25,.10,14,.0),(1.30,2.30,.16,9,.3),(0,1.25,.20,1,0)):       # the floor
        for i in range(n):
            a0,a1=TAU*i/n+ph+.012,TAU*(i+1)/n+ph-.012;h=y+rn.uniform(-.02,.02);k=5 if n>1 else 24
            if n>1:P=[(r1*math.sin(lerp(a0,a1,j/k)),r1*math.cos(lerp(a0,a1,j/k))) for j in range(k+1)]+[(r0*math.sin(lerp(a1,a0,j/3)),r0*math.cos(lerp(a1,a0,j/3))) for j in range(4)]
            else:P=[(r1*math.sin(TAU*j/k),r1*math.cos(TAU*j/k)) for j in range(k)]
            m.loft([[V3(x,yy,z) for x,z in P] for yy in(-.45,h-.03)]+[[V3(x*.992,h,z*.992) for x,z in P]],Z(rn.uniform(.86,1.04)),angle=30)
    PW.lit(m,m.tube([V3(2.325*math.sin(a),.175,2.325*math.cos(a)) for a in [TAU*i/48 for i in range(49)]],.035,5,flat3(G),angle=70,ao=0),253)
    f=lambda u:V3(2.02+.40*math.sin(math.pi*u*.95)-1.52*u**2.1,.10+5.75*u**.94,0)      # one horn, from its foot to its tip
    for s in(-1,1):
        cuts=(0,.17,.36,.55,.73,.89,1.0)
        for i in range(6):
            u0,u1=cuts[i]+.006,cuts[i+1]-.010;R=[]
            for j in range(4):
                u=lerp(u0,u1,j/3);p=f(u);t=(f(min(1,u+.01))-f(max(0,u-.01))).normalized();o=V3(t.y,-t.x,0);w,d=lerp(.60,.20,u**1.2)*(1.05 if j in(1,2) else .97),lerp(.52,.20,u**1.2)*(1.05 if j in(1,2) else .97);c=.66;q=[(1,c),(c,1),(-c,1),(-1,c),(-1,-c),(-c,-1),(c,-1),(1,-c)];R.append([(lambda v:V3(s*v.x,v.y,v.z))(p+o*w*x+V3(0,0,d*z)) for x,z in q])
            ob=m.loft(R,Z(rn.uniform(.88,1.06)),angle=30)
            u=(u0+u1)/2;p=f(u);t=(f(u+.01)-f(u-.01)).normalized();d=lerp(.52,.20,u**1.2)*1.05;k=lerp(1.0,.42,u)
            for z in((1,-1) if i else()):rune(m,TR(s*p.x,p.y,z*(d+.012))@(RY(math.pi) if z<0 else I4)@RZ(math.atan2(s*t.x,t.y)*(-1 if z>0 else 1)),.62*k,i+(3 if s>0 else 0),G)
        m.loft([[V3(s*2.02+x*1.02,y,z*.95) for x,z in((-1,-.7),(-.7,-1),(.7,-1),(1,-.7),(1,.7),(.7,1),(-.7,1),(-1,.7))] for y in(-.45,.42)]+[[V3(s*2.02+x*.80,.62,z*.74) for x,z in((-1,-.7),(-.7,-1),(.7,-1),(1,-.7),(1,.7),(.7,1),(-.7,1),(-1,.7))]],Z(.95),angle=30)
        for i,(a,r,z) in enumerate(((.8,.30,1.5),(2.2,.24,1.1),(-1.0,.27,-1.4))):stone(m,(s*(2.7+.2*i),.10,z*.8),(r*1.2,r,r),(A,B),i+(4 if s>0 else 8),RY(a),8,5)
        tuftg(m,s*3.35,.7,.36,3 if s>0 else 5);tuftg(m,s*3.0,-1.5,.32,6 if s>0 else 2)
    M=TR(0,6.10,0);n=6                                                       # the star, and the ring of broken stone turning about it
    PW.lit(m,m.loft([[M@V3(.012*math.sin(TAU*i/n),-.62,.012*math.cos(TAU*i/n)) for i in range(n)],[M@V3(.33*math.sin(TAU*i/n),-.06,.33*math.cos(TAU*i/n)) for i in range(n)],[M@V3(.30*math.sin(TAU*i/n),.10,.30*math.cos(TAU*i/n)) for i in range(n)],[M@V3(.012*math.sin(TAU*i/n),.62,.012*math.cos(TAU*i/n)) for i in range(n)]],lambda co,nn,t:lerp(C(0x3ac894),C(0xd8ffee),sstep(-.7,.8,nn.y*.5+nn.x*.45+nn.z*.45)),angle=10),253)
    for i in range(7):
        a0=TAU*i/7+.10;a1=a0+.56;X=M@RX(.42)@RZ(.20);m.loft([[X@V3(r*math.sin(a),y,r*math.cos(a)) for r,y in((.74,-.07),(.92,-.05),(.92,.05),(.74,.07))] for a in(a0,lerp(a0,a1,.5),a1)],Z(1.05),angle=30)
    return m
def wl_veil():      # what hangs in it once the way is open: turning arms of light, thin enough to see through. Its middle at 0, seen from both sides
    m=BM('wl_veil',.1)
    for k in range(5):
        for s,(r0,r1,w,c) in enumerate(((.18,1.62,.10,0x7affc8),(.45,1.40,.05,0xe0fff4))):
            L,R=[],[];n=14
            for i in range(n+1):
                u=i/n;a=TAU*k/5+s*.36+u*2.1;r=lerp(r0,r1,u);h=w*math.sin(math.pi*min(1,u*1.02+.02))**.7+.004;L.append(V3((r-h)*math.sin(a),(r-h)*math.cos(a),.0));R.append(V3((r+h)*math.sin(a),(r+h)*math.cos(a),.0))
            V=L+R;F=[]
            for i in range(n):F+=[(i,i+1,n+2+i),(i,n+2+i,n+1+i)]
            PW.lit(m,raw(m,V+[v.copy() for v in V],F+[(c_+2*n+2,b+2*n+2,a_+2*n+2) for a_,b,c_ in F],flat3(c)),253)
    star_(m,I4,.34,.12,6,.05,0xe0fff4);star_(m,I4,.34,.12,6,-.05,0xe0fff4);return m
# ---- the canyon ----
TIM=0x8a5e38;TID=0x5e3e26
def beam(m,a,b,w,c=TIM,d=None):a,b=V3(*a),V3(*b);v=b-a;R=V3(0,1,0).rotation_difference(v.normalized()).to_matrix().to_4x4();m.box((w,v.length,d or w),wd(vr(c,.07)),bevel=min(.02,w*.15),segs=1,M=TR(*((a+b)/2))@R)
def x_headframe():      # the lift head: legs, a great wheel and the cage under it, 11.6 m high
    m=BM('x_headframe',.7);H=10.0;rn=random.Random(4)
    for sx in(-1,1):
        for sz in(-1,1):beam(m,(sx*2.15,-.3,sz*2.35),(sx*1.35,H,sz*1.45),.36);bx(m,(.62,.5,.62),(sx*2.12,.12,sz*2.32),0x8f8a86,None,.04,stn(0x8f8a86));[m.box((.44,.10,.44),irn(),bevel=.01,segs=1,M=TR(sx*lerp(2.15,1.35,(y+.3)/(H+.3)),y,sz*lerp(2.35,1.45,(y+.3)/(H+.3)))) for y in(1.0,3.9,6.9)]
    for y0,y1 in((.9,3.8),(3.9,6.8),(6.9,9.7)):
        f=lambda y:(lerp(2.15,1.35,(y+.3)/(H+.3)),lerp(2.35,1.45,(y+.3)/(H+.3)))
        (xa,za),(xb,zb)=f(y0),f(y1)
        for s in(-1,1):beam(m,(s*xa,y0,-za),(s*xb,y1,zb),.16,TID);beam(m,(s*xa,y0,za),(s*xb,y1,-zb),.16,TID);beam(m,(-xa,y0,s*-za),(xb,y1,s*-zb),.16,TID) if s>0 else None;beam(m,(s*xb,y1,-zb-.25),(s*xb,y1,zb+.25),.24);beam(m,(-xb-.25,y1+.04,s*zb),(xb+.25,y1+.04,s*zb),.24)
    for x in [-1.7+.485*i for i in range(8)]:bx(m,(.44,.10,4.0),(x,H+.10,0),vr(TIM,.08),None,.012)
    for s in(-1,1):beam(m,(s*.55,H+.1,-1.1),(s*.22,H+1.6,0),.20);beam(m,(s*.55,H+.1,1.1),(s*.22,H+1.6,0),.20);ro(m,[(.17,-.10),(.17,.10),(0,.12)],(s*.30,H+1.55,0),0,12,irn(),RZ(math.pi/2))
    M=TR(0,H+1.55,0)@RY(math.pi/2);n=36                                         # the wheel, its groove and spokes
    m.loft([[M@V3(r*math.sin(TAU*i/n),r*math.cos(TAU*i/n),z) for i in range(n)] for r,z in((1.36,-.16),(1.50,-.16),(1.40,-.05),(1.40,.05),(1.50,.16),(1.36,.16),(1.28,.08),(1.28,-.08),(1.36,-.16))],irn(0x55555f,1.3),caps=False,angle=30)
    for i in range(8):a=TAU*i/8;tb(m,[M@V3(.15*math.sin(a),.15*math.cos(a),0),M@V3(1.30*math.sin(a),1.30*math.cos(a),0)],.055,IR,6,1,irn(0x6a6a74,1.2))
    ro(m,[(0,-.26),(.10,-.26),(.22,-.16),(.22,.16),(.10,.26),(0,.26)],(0,0,0),0,12,irn(0x6a6a74,1.3),M@RX(math.pi/2));tb(m,[(0,H+1.55,1.42),(0,3.2,1.42)],.030,0x2a2a2e,5,1,irn());tb(m,[(0,H+1.52,-1.42),(0,H-1.4,-1.62),(0,.35,-2.9)],.030,0x2a2a2e,5,1,irn());ro(m,[(.34,-.55),(.42,-.5),(.42,.5),(.34,.55)],(0,.55,-3.0),0,14,wd(TID),RZ(math.pi/2));[bx(m,(.14,.95,.30),(s*.62,.45,-3.0),TIM,None,.02) for s in(-1,1)]
    for i in range(9):bx(m,(.50,.13,4.6),(-2.08+.52*i,.22,0),vr(TIM,.08),None,.014)
    for x,z in((-.95,.45),(.95,.45),(-.95,2.35),(.95,2.35)):bx(m,(.10,2.7,.10),(x,1.62,z),IR,None,.01,irn())          # the cage
    for y in(.36,1.35,2.95):[bx(m,(2.0,.09,.07),(0,y,z),IR,None,.008,irn()) for z in((.45,2.35) if y!=1.35 else(.45,))];[bx(m,(.07,.09,1.95),(s*.95,y,1.4),IR,None,.008,irn()) for s in(-1,1)]
    for i in range(7):bx(m,(.035,2.55,.035),(-.72+.24*i,1.65,.45),IR,None,0,irn());[bx(m,(.035,2.55,.035),(s*.95,1.65,.70+.24*i),IR,None,0,irn()) for s in(-1,1)]
    bx(m,(1.9,.10,1.9),(0,.34,1.4),TIM);bx(m,(2.1,.08,2.1),(0,3.02,1.4),0x5a3a2a);lamp(m,(1.95,3.05,2.35),s=2.0);beam(m,(1.85,3.75,2.0),(2.0,3.75,2.55),.08,IR);bigbell(m,(-1.75,3.05,2.35),.42)
    for i,(x,z,s) in enumerate(((2.9,1.4,.34),(3.1,.9,.24),(-2.9,-1.2,.38))):stone(m,(x,.02,z),(s,s*.7,s*.9),(0xa0543a,0xe0926a),i,None,8,5)
    return m
def x_hatch():
    m=BM('x_hatch',.4);[plate(m,[(x0,-.88),(x0+.29,-.88),(x0+.29,.88),(x0,.88)],0,.10,wd(vr(0x7a5434,.09)),M=TR(0,.05,0)@RX(-math.pi/2),bevel=.012) for x0 in [-.88+.295*i for i in range(6)]]
    for z in(-.55,.55):bx(m,(1.72,.05,.13),(0,.175,z),IR,None,.01,irn());[nail(m,(x,.205,z),RX(-math.pi/2),.028) for x in(-.7,-.25,.25,.7)]
    for s in(-1,1):bx(m,(.16,.22,2.05),(s*.98,.08,0),0x8f8a86,None,.03,stn(0x8f8a86));bx(m,(2.12,.22,.16),(0,.08,s*.98),0x8f8a86,None,.03,stn(0x8f8a86))
    m.tube([V3(.19*math.sin(a),.20+.02*math.cos(a),.42+.19*math.cos(a)) for a in [TAU*i/16 for i in range(17)]],.030,6,irn(0x6a6a74,1.3),angle=60);tuftg(m,1.15,.5,.30,2);tuftg(m,-1.12,-.7,.26,5);return m
def x_tank():       # Ironwater's water tower
    m=BM('x_tank',.8);rn=random.Random(3)
    for sx in(-1,1):
        for sz in(-1,1):beam(m,(sx*1.85,-.3,sz*1.85),(sx*1.42,6.9,sz*1.42),.30);bx(m,(.6,.42,.6),(sx*1.83,.05,sz*1.83),0xa08a72,None,.04,stn(0xa08a72))
    for y0,y1 in((.7,3.4),(3.6,6.4)):
        f=lambda y:lerp(1.85,1.42,(y+.3)/7.2)
        for s in(-1,1):beam(m,(-f(y0),y0,s*f(y0)),(f(y1),y1,s*f(y1)),.13,TID);beam(m,(f(y0),y0,s*f(y0)),(-f(y1),y1,s*f(y1)),.13,TID);beam(m,(s*f(y0),y0,-f(y0)),(s*f(y1),y1,f(y1)),.13,TID);beam(m,(s*f(y0),y0,f(y0)),(s*f(y1),y1,-f(y1)),.13,TID);beam(m,(-f(y1)-.2,y1+.1,s*f(y1)),(f(y1)+.2,y1+.1,s*f(y1)),.22);beam(m,(s*f(y1),y1+.12,-f(y1)-.2),(s*f(y1),y1+.12,f(y1)+.2),.22)
    m.lathe([(2.62,6.86),(2.70,6.90),(2.70,7.02),(0,7.02)],20,wd(TIM),angle=40);n=26
    for i in range(n):a=TAU*(i+.5)/n;q=vr(0xa8784a,.10);m.loft([[RY(a)@V3(x*2.42*math.pi/n*.985,y,2.40+dz*.09) for x,dz in((-1,0),(1,0),(1,-1),(-1,-1))] for y in(7.02,10.25)],wd(q),angle=30)
    for y in(7.45,8.3,9.2,10.0):m.loft([[V3(r*math.sin(TAU*i/28),yy,r*math.cos(TAU*i/28)) for i in range(28)] for r,yy in((2.44,y-.06),(2.49,y-.05),(2.49,y+.05),(2.44,y+.06))],irn(0x4a4a54,1.2),caps=False,angle=40)
    PW.lit(m,m.lathe([(2.36,10.12),(0,10.14)],20,flat3(0x3a7a9a),caps=False),255);N=20
    for q in range(5):
        t0,t1=q/5,min(1,(q+1)/5+.04);f=lambda t:2.78*(1-t)+.03;y=lambda t:10.22+1.55*t;off=(q%2)*.5;m.loft([[V3(f(t0)*math.sin(TAU*(i+off)/N),y(t0),f(t0)*math.cos(TAU*(i+off)/N)) for i in range(N)],[V3(f(t0)*math.sin(TAU*(i+off)/N),y(t0)+.09,f(t0)*math.cos(TAU*(i+off)/N)) for i in range(N)],[V3(f(t1)*math.sin(TAU*(i+off)/N),y(t1)+.05,f(t1)*math.cos(TAU*(i+off)/N)) for i in range(N)]],lambda co,nn,t:C(0x7a5238)*lerp(.6,1.2,sstep(-.6,.95,nn.y*.8+nn.z*.3))*(1.10 if t%2 else .88),caps=False,angle=26)
    m.loft([[V3(r*math.sin(TAU*i/20),yy,r*math.cos(TAU*i/20)) for i in range(20)][::-1] for r,yy in((2.76,10.2),(2.3,10.3))],wd(TID),caps=False,angle=40);ro(m,[(.12,0),(.12,.16),(.05,.30),(0,.34)],(0,11.72,0),IR,8,irn())
    for s in(-1,1):beam(m,(s*.24,.0,2.35),(s*.24,10.3,2.62),.075,TID)
    for i in range(19):bx(m,(.50,.05,.06),(0,.5+.52*i,2.36+.0265*(.5+.52*i)),TID,None,.006)
    tb(m,[(0,6.9,-1.9),(0,6.2,-2.5),(0,5.0,-2.9),(0,4.3,-3.35)],.15,IR,9,4,irn(0x6a6a74,1.2));ro(m,[(.17,-.10),(.21,0),(.17,.10)],(0,4.35,-3.33),IR,10,irn(),RX(.6));tb(m,[(.0,4.4,-3.35),(.35,3.9,-3.5),(.30,2.5,-3.45)],.018,0xc8a878,5,3);m.box((1.5,1.15,.05),wd(0xd8b070),bevel=.02,segs=1,M=RY(.55)@TR(0,8.75,2.50));[m.box((w,h,.02),flat3(0x7a3a28),bevel=0,M=RY(.55)@TR(x,y,2.535),ao=0) for w,h,x,y in((.95,.13,0,8.95),(.65,.13,0,8.65),(.14,.40,-.25,8.80),(.14,.40,.25,8.80))]
    return m
def x_minegate():       # Deepcut, chained: 4 m wide, facing +z
    m=BM('x_minegate',.6);IRN=0x5a5a68
    for s in(-1,1):bx(m,(.46,3.9,.52),(s*2.25,1.9,0),TIM,None,.03);bx(m,(.60,.42,.66),(s*2.25,.16,0),0xa0684a,None,.04,stn(0xa0684a))
    bx(m,(5.4,.50,.62),(0,3.72,0),TIM,None,.03);bx(m,(4.9,.24,.80),(0,4.06,0),TID,None,.02);[beam(m,(s*2.1,2.75,.12),(s*1.35,3.5,.12),.20,TID) for s in(-1,1)]
    for s in(-1,1):
        m.box((1.92,3.2,.16),irn(IRN,1.1),bevel=.02,segs=1,M=TR(s*.985,1.68,0))
        for y in(.35,1.68,3.02):m.box((1.90,.20,.09),irn(0x3e3e48,1.2),bevel=.012,segs=1,M=TR(s*.985,y,.10));[nail(m,(s*.985+x,y,.15),None,.042,IRN) for x in(-.78,-.40,0,.40,.78)]
        for x in(-.80,.80):m.box((.14,3.18,.08),irn(0x3e3e48,1.2),bevel=.01,segs=1,M=TR(s*.985+x,1.68,.10))
        beam(m,(s*.22,.45,.10),(s*1.75,1.55,.10),.11,0x3e3e48,.07);beam(m,(s*.22,1.80,.10),(s*1.75,2.92,.10),.11,0x3e3e48,.07)
    def link(p,R,r=.085,t=.024):m.tube([p+R@V3(r*math.sin(a)*.72,r*math.cos(a)*1.25,0) for a in [TAU*i/10 for i in range(11)]],t,5,irn(0x8a8a94,1.3),angle=60,ao=.4)
    for a,b in(((-1.55,2.75,.24),(1.45,.80,.24)),((-1.45,.85,.27),(1.55,2.65,.27))):
        A,B=V3(*a),V3(*b);n=19
        for i in range(n):u=i/(n-1);p=A.lerp(B,u)+V3(0,-.22*math.sin(math.pi*u),0);link(p,V3(0,1,0).rotation_difference((B-A).normalized()).to_matrix().to_4x4()@(RY(math.pi/2) if i%2 else I4))
    m.box((.42,.40,.16),brs(0xb8863a),bevel=.05,segs=2,M=TR(0,1.58,.34));m.tube([V3(.13*math.cos(a),1.78+.17*math.sin(a),.34) for a in [math.pi*i/8 for i in range(9)]],.034,6,irn(0x8a8a94,1.3),angle=60);ro(m,[(.045,0),(0,.01)],(0,1.60,.425),0,8,flat3(0x1a1410),RX(math.pi/2));m.box((.03,.10,.01),flat3(0x1a1410),bevel=0,M=TR(0,1.54,.43),ao=0)
    m.box((1.15,.80,.06),wd(0xc89a5c),bevel=.02,segs=1,M=TR(1.0,2.45,.24)@RZ(-.05));skull(m,(1.0,2.38,.27),1.15);[m.box((.62,.07,.02),flat3(0x8a2a1c),bevel=0,M=TR(1.0,2.13,.28)@RZ(q),ao=0) for q in(.35,-.42)]
    for i,(x,y,z,a,b,d) in enumerate(((-3.2,1.1,-.35,1.15,1.7,.95),(3.3,1.3,-.40,1.25,1.9,1.0),(-3.9,.4,.35,.85,.8,.75),(4.0,.35,.45,.8,.75,.7),(-2.9,2.9,-.55,.75,.8,.7),(2.95,3.3,-.6,.85,.8,.7),(0,4.75,-.55,2.2,.75,.8),(-1.8,4.6,-.5,1.2,.7,.75),(1.9,4.65,-.5,1.3,.8,.75))):stone(m,(x,y,z),(a,b,d),(0xa0543a,0xe0926a),i+3,RY(i),10,6,band=PW.strat(),k=.18)
    lamp(m,(-2.25,3.0,.55),s=1.8);beam(m,(-2.25,3.68,.2),(-2.25,3.68,.65),.08,IR);return m
def x_stake():      # three sharpened logs lashed together, a strip of the gang's red on them
    m=BM('x_stake',.4)
    for i,(x,z,H,r,t) in enumerate(((0,0,3.65,.25,.0),(-.34,.10,3.15,.20,.07),(.33,.12,3.30,.21,-.06))):
        M=TR(x,-.15,z)@RZ(t);bole(m,[M@V3(0,0,0),M@V3(.02,H*.5,0),M@V3(0,H-.42,0)],r,r*.88,0x5e4026,0xa87e50,n=10,k=2,roots=0,flare=0,ridge=.04);m.loft([[M@V3(q*math.cos(TAU*j/8),y,q*math.sin(TAU*j/8)) for j in range(8)] for q,y in((r*.86,H-.44),(r*.80,H-.36),(.012,H))],lambda co,n,q:C(0xd8b07a)*lerp(.66,1.12,sstep(-.6,.9,n.y+n.z*.4)),angle=22)
    for y in(.95,2.25):[m.tube([V3(.02+.62*math.sin(a),y+dy+.03*math.sin(a*2),.07+.36*math.cos(a)) for a in [TAU*k/18 for k in range(19)]],.034,5,wd(0xc8a878),angle=60,ao=.6) for dy in(-.05,.02,.09)]
    cloth(m,[[V3(-.12+.10*j+.02*math.sin(i),2.30-.20*i,.42+.03*math.sin(i*1.3+j)) for j in range(4)] for i in range(6)],0xb83a2a);[leafy(m,p[0]) for p in m.parts[-2:]];skull2(m,(0,2.72,.30),1.05);tuftg(m,.45,.35,.28,3,0xa08a4a,0xe8d890,5);return m
def x_flag():       # the red flag of the Mesa, 6 m
    m=BM('x_flag',.4);bole(m,[(0,-.2,0),(.03,3,0),(0,6.1,0)],.105,.06,0x5e4026,0xa87e50,n=8,k=2,roots=0,flare=0,ridge=.03);ro(m,[(0,0),(.09,.04),(.10,.12),(.05,.20),(0,.30)],(0,6.05,0),0,8,brs())
    cloth(m,[[V3(.05+1.75*i/7,5.95-1.12*j/4*(1-.10*i/7)-.10*(i/7)**2-(.10*math.sin(i*2.1+1) if j==4 else 0),.16*math.sin(i*1.05+j*.35)*(i/7)) for i in range(8)] for j in range(5)],lambda co:C(0xb83a2a) if abs(co.y-5.38)>.10 or co.x<.35 else C(0xb83a2a));[leafy(m,p[0]) for p in m.parts[-2:]]
    for s in(1,-1):                                                          # a mesa and a sun on it, on both sides
        for w,h,x,y in((.62,.10,.95,5.10),(.40,.12,.95,5.21),(.26,.10,.95,5.31)):m.box((w,h,.012),flat3(0xf4d8a0),bevel=0,M=TR(x,y,.16*math.sin(x/1.75*7*1.05+.7)*(x/1.75)+s*.030),ao=0)
        ro(m,[(.115,0),(0,.004)],(.95,5.56,.16*math.sin(.95/1.75*7*1.05+.5)*(.95/1.75)+s*.030),0,14,flat3(0xffcf40),RX(math.pi/2*s),ao=0)
    for y in(5.9,4.95):m.tube([V3(.09*math.sin(a),y,.09*math.cos(a)) for a in [TAU*k/8 for k in range(9)]],.022,5,wd(0xc8a878),angle=60)
    for i in range(5):a=i*1.3;stone(m,(.30*math.sin(a),.03,.30*math.cos(a)),(.18,.14,.16),(0xa0543a,0xe0926a),i,None,7,4)
    return m
def x_cave():       # a home dug into red rock, 5 m by 3.6 by 4, facing +z: 0 the awning
    m=BM('x_cave',.7);SP=PW.strat()
    ob=stone(m,(0,1.45,-.35),(4.9,3.35,3.75),(0x9a4e34,0xd08a56),11,None,24,14,k=.12,f=1.3,band=SP)
    for v in ob.data.vertices:                                             # its face cut back flat behind the door
        if abs(v.co.x)<2.5 and v.co.y<3.4:v.co.z=min(v.co.z,2.95)
    for i,(x,y,z,a,b,d) in enumerate(((-3.6,.5,1.6,1.4,1.05,1.2),(3.7,.6,1.4,1.5,1.2,1.25),(-1.5,3.6,-.5,2.2,1.1,1.9),(2.0,3.5,-.9,1.8,1.0,1.6),(4.6,.2,-.6,.9,.7,.9),(-4.7,.25,-.4,1.0,.8,.95),(-2.6,.15,3.0,.45,.32,.40),(2.9,.12,3.2,.38,.28,.36))):stone(m,(x,y,z),(a,b,d),(0x9a4e34,0xd08a56),20+i,RY(i),11,7,k=.18,band=SP)
    N=12;arch=[(1.22*math.cos(a),1.35+1.22*math.sin(a)) for a in [math.pi*i/N for i in range(N+1)]];z=3.44       # the mouth: a dark throat behind a frame of timber
    P=[(1.24,-.05)]+arch+[(-1.24,-.05)];V=[V3(x,y,2.99) for x,y in P]+[V3(0,.9,2.99)];raw(m,V,[(i,i+1,len(P)) for i in range(len(P)-1)]+[(len(P)-1,0,len(P))],lambda co,n,t:lerp(C(0x0e0807),C(0x3a1e16),sstep(.35,1.25,math.hypot(co.x,(co.y-.9)*.8))))
    m.loft([[V3(x*k,(y-1.35)*k+1.35 if y>1 else y,zz) for x,y in P] for k,zz in((1.0,2.97),(1.03,3.36),(1.17,3.42),(1.36,3.30),(1.46,2.90))],lambda co,n,t:C(0x9a4e34)*lerp(.55,1.20,sstep(-.6,.95,n.y*.6+n.z*.5))*(1+.14*noise(co,3)),closed=False,caps=False,angle=34);orient(m.parts[-1][0],V3(0,0,1))
    PW.lit(m,ball_(m,(.95,1.95,3.55),.10,0xffc860),254);tb(m,[(.95,2.05,3.55),(.95,2.45,3.55)],.015,IR,4,1)
    for s in(-1,1):beam(m,(s*1.38,-.1,z+.10),(s*1.34,2.55,z+.10),.22,TID)
    beam(m,(-1.75,2.62,z+.12),(1.75,2.62,z+.12),.24,TIM);[beam(m,(s*1.34,2.0,z+.12),(s*.85,2.52,z+.12),.12,TID) for s in(-1,1)]
    AW=zp(.72,1.12,.05,4);W=1.72                                             # the awning on two poles
    for f in(0,1):m.loft([[V3(-W+2*W*i/6,2.70-.62*j/4-.10*math.sin(math.pi*i/6*1)*(j/4)-(.12 if (j==4 and i%2) else 0)-f*.012,z+.22+1.38*j/4) for i in range(7)][::(1 if f else -1)] for j in range(5)],AW,closed=False,caps=False,angle=60,zone=0);orient(m.parts[-1][0],V3(0,1 if not f else -1,.3))
    for s in(-1,1):beam(m,(s*1.66,-.1,z+1.58),(s*1.62,2.14,z+1.56),.09,TIM);tb(m,[(s*1.62,2.10,z+1.56),(s*2.05,.02,z+2.05)],.014,0xc8a878,4,1)
    for x,y,zz,r in((-2.35,2.05,2.72,.30),(2.45,2.25,2.52,.27)):                # round windows, lit by night
        d=V3(x*.55,.35,1.9).normalized();R=V3(0,0,1).rotation_difference(d).to_matrix().to_4x4();M=TR(x,y,zz)@R;ro(m,[(r*1.05,-.25),(r*1.32,-.05),(r*1.30,.10),(r*1.0,.12),(r*.98,-.02)],(0,0,0),0,14,wd(TID),M@RX(math.pi/2),caps=False);PW.lit(m,ro(m,[(r*1.0,.0),(0,.01)],(0,0,0),0,14,flat3(0xffc860),M@RX(math.pi/2),ao=0),254);bx(m,(r*2,.045,.04),(0,0,0),TID,M@TR(0,0,.04),0);bx(m,(.045,r*2,.04),(0,0,0),TID,M@TR(0,0,.04),0)
    for x,zz,s,c in((-1.95,z+.45,1,0xc8683e),(-2.25,z+.95,.72,0x8a4a3a),(1.98,z+.40,.86,0xd89a5a)):urn(m,(x,0,zz),s*.62,c,0x3a2a20)
    m.lathe([(.20,0),(.24,.02),(.17,.85),(.0,.85)],10,wd(0x9a5a3c),M=TR(1.5,4.35,-1.1),angle=40);tuftg(m,3.3,2.4,.34,2,0xa08a4a,0xe8d890,5);tuftg(m,-3.2,2.7,.30,6,0xa08a4a,0xe8d890,5);return m
def ball_(m,p,r,c):return m.lathe([(r*math.sin(math.pi*i/6),-r*math.cos(math.pi*i/6)) for i in range(7)],9,flat3(c),M=TR(*p),angle=70,ao=0)
def x_hides():      # hides drying on a rail
    m=BM('x_hides',.3)
    for s in(-1,1):beam(m,(s*.98,-.05,.24),(s*.86,1.92,-.03),.07,TIM);beam(m,(s*.98,-.05,-.24),(s*.86,1.92,.03),.07,TIM);[m.tube([V3(s*.88+.06*math.cos(a),1.72+.05*math.sin(a),.07*math.sin(a)) for a in [TAU*k/8 for k in range(9)]],.018,4,wd(0xc8a878),angle=60,ao=.4)]
    tb(m,[(-1.12,1.74,0),(0,1.71,0),(1.12,1.74,0)],.034,TID,7,2)
    for i,(x,w,h,c) in enumerate(((-.60,.40,.78,0xb8623e),(-.10,.42,.92,0xd8a068),(.42,.46,.70,0x8a5238))):
        P=[];pr=(.62,.92,.74,.86,1.0,.55)
        for j,q in enumerate(pr):P.append([V3(x+w*q*(k/4-.5)+.02*math.sin(j*2+k),1.76-h*j/5-(.07 if j==5 and k in(0,4) else 0)+(.05 if j==5 and k==2 else 0),.045+.03*math.sin(j*1.1+k*.8+i)) for k in range(5)])
        cloth(m,P,c);[leafy(m,p[0]) for p in m.parts[-2:]];[tb(m,[(x+s*w*.30,1.76,.05),(x+s*w*.30,1.80,-.02)],.018,0xc8a878,4,1) for s in(-1,1)]
    return m
def x_rib():        # a rib of the thing that fell: a broken ring 7 m across the middle, a seam of light along it
    m=BM('x_rib',.6);n=30;rn=random.Random(5);MT=0x566074;prof=lambda k:[(.62*k,.0),(.44*k,.40*k),(-.10*k,.52*k),(-.56*k,.30*k),(-.62*k,-.10*k),(-.30*k,-.50*k),(.36*k,-.46*k)]
    for a0,a1 in((-1.66,-.62),(-.56,.34),(.40,1.02),(1.10,1.72)):
        k_=max(3,int((a1-a0)*8));R=[]
        for i in range(k_+1):
            a=lerp(a0,a1,i/k_);k=1.0 if 0<i<k_ else .80;k*=lerp(1.12,.86,abs(a)/1.7);R.append([V3((7+x)*math.sin(a),(7+x)*math.cos(a),z) for x,z in prof(k)])
        m.loft(R,lambda co,nn,t:C(MT)*lerp(.42,1.55,sstep(-.6,.95,nn.y*.6+nn.z*.35-nn.x*.15))*(1+.12*noise(co,1.8)),angle=26)
    for a in(-1.35,-.95,-.25,.10,.70,1.38):M=RZ(-a)@TR(0,7.0,0);m.loft([[M@V3(x,y,z) for y,z in((.80,.34),(.66,.62),(-.72,.40),(-.72,-.40),(.66,-.62),(.80,-.34))] for x in(-.16,-.10,.10,.16)],irn(0x3a4050,1.3),angle=24)
    for s in(1,-1):PW.lit(m,m.tube([V3(7.05*math.sin(a),7.05*math.cos(a),s*(.52-.04*abs(a))) for a in [lerp(-1.58,1.60,i/26) for i in range(27)]],.075,5,flat3(0x7affc8),angle=70,ao=0),253)
    for a,L in((-1.66,1.1),(1.72,1.3),(.37,.7)):
        for j in range(5):p=V3((6.8+.35*math.sin(j*2.3))*math.sin(a),(6.8+.35*math.sin(j*2.3))*math.cos(a),.3*math.cos(j*2.3));d=V3(math.cos(a),-math.sin(a),0)*(1 if a>0 else -1);tb(m,[p,p+d*L*.4+V3(0,0,.1*math.sin(j)),p+d*L*(.6+.1*(j%3))+V3(.12*math.sin(j*3),-.12,.2*math.cos(j*2))],.030,0x2a2a30,5,3,irn())
    return m
def x_shard():      # glass stars grown out of the ground about it
    m=BM('x_shard',.3)
    for i,(x,z,h,r,tx,tz) in enumerate(((0,0,1.55,.19,.02,.04),(.30,.10,1.05,.14,-.32,.12),(-.28,.12,1.18,.15,.30,.10),(.10,-.30,.90,.13,.0,-.34),(-.10,.36,.70,.11,.10,.42),(.46,-.20,.52,.09,-.5,-.2))):PW.lit(m,ro(m,[(0,-.05),(r*.70,-.05),(r,h*.30),(r*.84,h*.74),(0,h)],(x,0,z),0,6,lambda co,n,t:lerp(C(0x3a90a8),C(0xd8ffff),sstep(-.7,.9,n.x*-.4+n.y*.5+n.z*.6)),RZ(tx)@RX(tz),angle=12),253)
    for i in range(6):a=i*1.05;stone(m,(.48*math.sin(a),-.02,.46*math.cos(a)),(.17,.12,.15),(0x3a4a5a,0x8aa0a8),i,None,7,4)
    return m
# ---- the Cinderlands ----
BASL=(0x26262c,0x74747f);EMB=0xff8a30
def bas(m,s,p,R=None,bev=.06,q=1.0,**k):P=stn(0x4e4e58,.50,1.35,.14,2);m.box(s,lambda co,n,t:P(co,n,t)*q,bevel=bev,segs=1,M=TR(*p)@(R or I4),**k)
def crackl(m,P,w=.05,c=0xff9a30):       # a line of fire along a face
    PW.lit(m,m.tube([V3(*p) for p in P],w,4,flat3(c),angle=80,ao=0),253)
def rune(m,M,s,k,c=0x7affc8):
    L=(((-.6,1,.6,1),(.6,1,.6,-1),(.6,-1,-.6,-1),(-.6,-1,-.6,.35),(-.6,.35,.05,.35),(.05,.35,.05,-.4)),((-.6,-.6,-.6,.6),(-.6,.6,.6,.6),(.6,.6,.6,-.6),(.6,-.6,-.6,-.6),(0,-.2,0,.2)),((-.6,.95,0,.35),(0,.35,.6,.95),(-.6,-.05,0,-.65),(0,-.65,.6,-.05)),((-.5,1,-.5,-.6),(-.5,-.6,.5,-1),(.5,-1,.5,-.2)),((0,-1,0,0),(0,0,-.6,.6),(-.6,.6,-.6,1),(0,0,.6,.6),(.6,.6,.6,1)),((-.6,1,.6,1),(.6,1,-.6,-1),(-.6,-1,.6,-1),(.6,-1,-.6,1)),((-.7,-1,-.7,-.2),(-.7,-.2,0,-.2),(0,-.2,0,.5),(0,.5,.7,.5),(.7,.5,.7,1)),((0,1,.6,.4),(.6,.4,0,-.2),(0,-.2,-.6,.4),(-.6,.4,0,1),(0,-.2,0,-1)))[k%8]      # signs made up for the game: no real alphabet
    for a,b,x,y in L:PW.lit(m,m.tube([M@V3(a*s*.5,b*s*.7,0),M@V3(x*s*.5,y*s*.7,0)],s*.085,4,flat3(c),angle=80,ao=0),253)
def e_circle():     # the Ash Circle: a floor of dark stone 5 m across the middle, eight standing stones, a ring of signs
    m=BM('e_circle',.7);n=24
    for r0,r1,y,k in((3.55,5.0,.20,16),(1.9,3.45,.23,12),(.0,1.82,.26,1)):
        for i in range(k):
            a0,a1=TAU*i/k+.012/max(.5,r1/4),TAU*(i+1)/k-.012/max(.5,r1/4);q=.88+.24*((i*7+k)%5)/5;st=max(2,24//k);P=[(r1*math.sin(lerp(a0,a1,j/st)),r1*math.cos(lerp(a0,a1,j/st))) for j in range(st+1)]+([(r0*math.sin(lerp(a1,a0,j/st)),r0*math.cos(lerp(a1,a0,j/st))) for j in range(st+1)] if r0 else [])
            if k==1:P=[(r1*math.sin(TAU*j/24),r1*math.cos(TAU*j/24)) for j in range(24)]
            plate(m,[(x,-z) for x,z in P],-.35,0,(lambda S:(lambda co,nn,t,q=q:S(co,nn,t)*q))(stn(0x4e4e58,.50,1.35,.14,2)),M=TR(0,y,0)@RX(-math.pi/2),bevel=.03)
    PW.lit(m,m.tube([V3(3.50*math.sin(TAU*i/48),.24,3.50*math.cos(TAU*i/48)) for i in range(49)],.055,4,flat3(0x7affc8),angle=80,ao=0),253);PW.lit(m,m.tube([V3(1.86*math.sin(TAU*i/36),.27,1.86*math.cos(TAU*i/36)) for i in range(37)],.045,4,flat3(0x7affc8),angle=80,ao=0),253)
    for i in range(12):a=TAU*(i+.5)/12;rune(m,RY(a)@TR(0,.245,2.68)@RX(-math.pi/2),.62,i)
    for i in range(6):a=TAU*i/6;PW.lit(m,m.tube([V3(.25*math.sin(a),.275,.25*math.cos(a)),V3(1.6*math.sin(a),.275,1.6*math.cos(a))],.035,4,flat3(0x7affc8),angle=80,ao=0),253)
    for i in range(8):
        a=i/8*TAU;x,z=5*math.cos(a),5*math.sin(a);R=RY(math.atan2(-x,-z));h=2.9+.35*math.sin(i*2.3);M=TR(x,0,z)@R@RZ(.05*math.sin(i*3.1))
        m.loft([[M@V3(sx*w,y,sz*d) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,d in((-.4,.44,.38),(.35,.42,.36),(.42,.36,.31),(h*.7,.32,.27),(h-.25,.28,.24),(h+.10*math.sin(i),.12,.10))],lambda co,n,t:C(0x4e4e58)*lerp(.5,1.4,sstep(-.75,.95,n.y*.55+n.z*.35-n.x*.15+.1))*(1+.13*noise(co,2)),angle=20);rune(m,M@TR(0,h*.56,.315),.34,i+3);crackl(m,[M@V3(-.10,.45,.33),M@V3(.06,.80,.325),M@V3(-.04,1.05,.32)],.018,EMB) if i%3==0 else None
    return m
def e_heart():      # Cragholm's hearth: a stone full of fire held up by a claw of basalt
    m=BM('e_heart',.6)
    for i,(r,y0,y1) in enumerate(((3.6,-.3,.42),(3.0,.42,.82),(2.35,.82,1.2))):
        k=14-2*i
        for j in range(k):a0,a1=TAU*j/k+.02,TAU*(j+1)/k-.02;P=[(r*math.sin(a),r*math.cos(a)) for a in(a0,(a0+a1)/2,a1)]+[((r-1.0)*math.sin(a),(r-1.0)*math.cos(a)) for a in(a1,a0)];q=.86+.26*((j*5+i)%4)/4;plate(m,[(x,-z) for x,z in P],y0-y1,0,(lambda S:(lambda co,nn,t,q=q:S(co,nn,t)*q))(stn(0x4e4e58,.50,1.35,.14,2)),M=TR(0,y1,0)@RX(-math.pi/2),bevel=.05)
    m.lathe([(1.5,.9),(1.4,1.18),(0,1.18)],16,flat3(0x2a1a14),caps=False)
    PW.lit(m,m.lathe([(1.36*math.sin(math.pi*i/9),2.25-1.36*math.cos(math.pi*i/9)) for i in range(10)],16,lambda co,n,t:lerp(C(0xff6a10),C(0xffe48a),sstep(-.2,.35,noise(co,1.9))),deform=lambda v,a:V3(v.x*(1+.06*math.sin(a*3)),v.y,v.z*(1+.06*math.cos(a*4))),angle=60),253)
    rn=random.Random(3)
    for i in range(15):                                                      # the crust on it
        a=i*2.39996;y=.95-1.8*(i+.5)/15;h=math.sqrt(1-y*y);d=V3(h*math.sin(a),y,h*math.cos(a));stone(m,tuple(V3(0,2.25,0)+d*1.22),(.42,.24,.38),(0x26262c,0x6a6a74),i,V3(0,1,0).rotation_difference(d).to_matrix().to_4x4()@RY(i),8,5)
    for i in range(5):a=TAU*i/5+.3;s,c=math.sin(a),math.cos(a);m.loft([[V3(r*s+w*c*u-w*.6*s*v,y,r*c-w*s*u-w*.6*c*v) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))] for r,y,w in((1.95,.9,.42),(2.10,1.7,.36),(1.95,2.6,.28),(1.55,3.4,.19),(1.10,3.95,.06))],lambda co,n,t:C(0x4e4e58)*lerp(.5,1.4,sstep(-.75,.95,n.y*.55+n.z*.35))*(1+.13*noise(co,2)),angle=24)
    for i in range(7):a=i*.9+.2;r0,r1=2.4,3.5;crackl(m,[(r0*math.sin(a),1.215,r0*math.cos(a)),((r0-.35)*math.sin(a+.10),1.215,(r0-.35)*math.cos(a+.10)),((r0-.7)*math.sin(a-.05),1.215,(r0-.7)*math.cos(a-.05))],.035)
    return m
def wheel_(m,M,r,w=.14,n=8):        # a cart wheel on M's x axis
    N=20;m.loft([[M@V3(x,q*math.sin(TAU*i/N),q*math.cos(TAU*i/N)) for i in range(N)] for x,q in((-w/2,r*.84),(-w/2,r),(w/2,r),(w/2,r*.84),(-w/2,r*.84))],wd(TIM),caps=False,angle=30);m.loft([[M@V3(x,q*math.sin(TAU*i/N),q*math.cos(TAU*i/N)) for i in range(N)] for x,q in((-w*.6,r),(-w*.6,r*1.05),(w*.6,r*1.05),(w*.6,r))],irn(),caps=False,angle=30)
    for i in range(n):a=TAU*i/n;tb(m,[M@V3(0,.08*math.sin(a),.08*math.cos(a)),M@V3(0,r*.88*math.sin(a),r*.88*math.cos(a))],.035,TIM,5,1)
    ro(m,[(0,-w*1.1),(.09,-w*1.1),(.13,-w*.6),(.13,w*.6),(.09,w*1.1),(0,w*1.1)],(0,0,0),0,10,wd(TID),M@RZ(math.pi/2))
def e_wagon(top=1):  # a wagon turned into a wall: its length across, the outside to +z; 0 the canvas
    m=BM('e_wagon' if top else 'e_wagon2',.5);rn=random.Random(5)
    bx(m,(3.05,.18,1.45),(0,.62,0),TID,None,.02)
    for s in(-1,1):
        for i in range(3):bx(m,(3.05,.30,.08),(0,.88+.32*i,s*.76),vr(TIM,.10),RX(s*.08),.014)
        for x in(-1.45,-.5,.5,1.45):bx(m,(.11,1.12,.12),(x,1.14,s*.80),TID,RX(s*.08),.014)
    for s in(-1,1):[bx(m,(.08,.30,1.5),(s*1.50,.88+.32*i,0),vr(TIM,.10),None,.014) for i in range(3)]
    for x in(-1.05,1.05):wheel_(m,TR(x,.50,.98)@RY(math.pi/2),.55);wheel_(m,TR(x,.50,-.98)@RY(math.pi/2),.55);tb(m,[(x,.50,-1.0),(x,.50,1.0)],.06,IR,6,1,irn())
    for i,(x,w,h,q) in enumerate(((-1.25,.52,1.75,.05),(-.68,.55,2.05,-.04),(-.10,.50,1.85,.03),(.46,.56,2.15,-.05),(1.05,.54,1.90,.06))):bx(m,(w,h,.09),(x,h/2+.10,1.18),vr(0x6a5040,.12),RZ(q)@RX(-.10),.016);nail(m,(x,1.35,1.10),None,.03)      # planks and scrap set up as a breastwork
    for y in(.75,1.45):bx(m,(3.15,.13,.07),(0,y,1.28-(y-.75)*.08),TID,RZ(.02),.012)
    m.box((.75,.62,.05),irn(0x6a6a74,1.2),bevel=.02,segs=1,M=TR(.62,1.15,1.30)@RZ(.08));[nail(m,(.62+x,1.15+y,1.335),None,.03) for x in(-.30,.30) for y in(-.24,.24)];ro(m,[(.42,-.03),(.40,.05),(.12,.09),(0,.14)],(-.72,1.25,1.32),0,14,irn(0x8a3a2a,1.2),RX(math.pi/2))
    for i in range(4):x=-1.35+.9*i;tb(m,[(x,.9,1.25),(x+.04,1.5,1.62),(x+.02,2.0,1.95)],.05,TIM,6,2);ro(m,[(.05,0),(0,.22)],(x+.02,1.98,1.94),0,6,flat3(0xd8b07a),RX(.8))
    for x,z,s in((-1.0,-.2,.9),(-.45,.15,1.0),(.9,-.1,.85)):m.lathe([(0,0),(.26*s,.02),(.30*s,.20*s),(.22*s,.42*s),(.08*s,.50*s),(.10*s,.56*s),(0,.56*s)],9,wd(0xb89868),M=TR(x,.72,z),angle=60)
    if top:
        for x in(-1.40,0,1.40):m.tube([V3(x,1.35+1.18*math.sin(a),.86*math.cos(a)) for a in [math.pi*i/12 for i in range(13)]],.045,6,wd(TIM),angle=60)
        Z=zp(.70,1.14,.06,3)
        for f in(0,1):m.loft([[V3(-1.62+3.24*i/8,1.42+(1.17-.07*math.sin(math.pi*((i%4)/4)))*math.sin(a)-f*.02,(.90-.05*math.sin(math.pi*((i%4)/4)))*math.cos(a)*(1-.02*f)) for i in range(9)][::(1 if f else -1)] for a in [math.pi*(j+.0)/10 for j in range(11)]],Z,closed=False,caps=False,angle=60,zone=0);orient(m.parts[-1][0],V3(0,1 if not f else -1,0))
        for s in(-1,1):tb(m,[(s*1.62,1.55,.86),(s*1.66,2.35,.45),(s*1.66,2.62,0),(s*1.66,2.35,-.45),(s*1.62,1.55,-.86)],.03,0xc8a878,5,3)
    return m
def e_wagon2():return e_wagon(0)
def e_door():       # the Door of Deepforge, 14 m by 10, facing +z
    m=BM('e_door',.9);GD=0xda9a3e;P=stn(0x4a4a54,.45,1.40,.14,1.6);rn=random.Random(6)
    for s in(-1,1):                                                          # the cut face of the mountain on either side
        for i,(x,y,z,a,b,d) in enumerate(((8.2,2.6,-.6,2.6,4.0,2.6),(7.8,7.4,-1.0,2.4,3.2,2.4),(10.2,1.2,.2,1.8,2.0,1.9),(9.6,5.4,-.8,1.9,2.6,2.1),(6.6,10.4,-1.2,2.4,1.8,2.1))):stone(m,(s*x,y,z),(a,b,d),BASL,i*3+(7 if s>0 else 40),RY(i*1.3),12,8,k=.20)
    for i,(x,y,a) in enumerate(((-4.0,10.9,2.4),(0,11.5,3.0),(4.1,11.0,2.5))):stone(m,(x,y,-1.0),(a,1.6,2.0),BASL,60+i,RY(i),12,8,k=.18)
    for i in range(5):courses(m,13.2-.5*i*0,-.4+2.05*i,1.65+2.05*i,3.2-.10*i,1,None,0x4a4a54,TR(0,0,-.4),seed=i+4,foot=.0,per=2.2,both=0,bev=.07,jc=0x16161c)
    for s in(-1,1):                                                          # two great pillars, hammer-headed, banded in gold
        X=TR(s*5,0,1.9);n=8;m.loft([[X@v for v in ng(n,r,y)] for r,y in((1.35,-.4),(1.35,.55),(1.12,.75),(.98,1.0),(.90,4.6),(.94,6.2))],P,angle=20,caps=False)
        for y,r in((.62,1.36),(2.6,1.0),(4.4,.97)):m.loft([[X@v for v in ng(n,q,yy)] for q,yy in((r-.04,y-.12),(r+.06,y-.08),(r+.06,y+.08),(r-.04,y+.12))],irn(GD,1.15),caps=False,angle=20)
        for k,(w,y,h) in enumerate(((1.9,6.35,.36),(2.15,6.75,.40),(2.45,7.2,.46),(2.75,7.72,.55))):bas(m,(w,h,w*1.02),(s*5,y+.05,1.9),bev=.06);bx(m,(w+.08,.09,w*1.02+.08),(s*5,y+h/2+.05,1.9),GD,None,.015,irn(GD,1.15))
        for k in range(4):rune(m,X@TR(0,1.55+.95*k+(.25 if k>1 else 0),.93),.46,k+(0 if s<0 else 4),0xffb040)
        bas(m,(1.5,.9,1.5),(s*3.55,.30,3.55),bev=.08);bx(m,(1.6,.10,1.6),(s*3.55,.78,3.55),GD,None,.02,irn(GD,1.15));ro(m,[(.35,0),(.55,.12),(.78,.45),(.82,.55),(.70,.52),(.40,.30),(0,.28)],(s*3.55,.82,3.55),0,12,irn(GD,1.1));flame(m,(s*3.55,1.26,3.55),2.7,5,seed=3+s)
    for i,(w,y,h,z) in enumerate(((6.6,6.45,.55,2.05),(5.6,7.05,.60,2.0),(4.2,7.65,.60,1.95),(2.8,8.25,.60,1.9))):bas(m,(w,h,1.0),(0,y,z-.35),bev=.06);bx(m,(w+.08,.10,1.08),(0,y+h/2+.02,z-.35),GD,None,.02,irn(GD,1.15))       # the stepped lintel, an anvil and hammer above it
    M=TR(0,9.45,1.75);m.loft([[M@V3(x*w,y,z*d) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,d in((-.95,.85,.34),(-.72,.85,.34),(-.62,.45,.24),(-.12,.42,.24),(.02,1.05,.32),(.32,1.15,.32))],irn(GD,1.2),angle=22);beam(m,(-.9,8.75+.9,2.12),(.75,11.05,2.12),.17,GD);m.box((1.15,.62,.42),irn(GD,1.2),bevel=.05,segs=1,M=TR(.80,11.10,2.12)@RZ(-.62))
    for s in(-1,1):                                                          # the leaves of the door
        X=TR(s*1.27,3.0,1.62);m.box((2.46,6.0,.34),irn(0x7a5430,1.15),bevel=.03,segs=1,M=X)
        for y in(-2.75,-1.35,.05,1.45,2.75):m.box((2.40,.24,.14),irn(GD,1.2),bevel=.02,segs=1,M=X@TR(0,y,.20));[ro(m,[(.10,0),(.09,.05),(0,.09)],(0,0,0),0,8,irn(GD,1.3),X@TR(x,y,.27)@RX(math.pi/2)) for x in(-.95,-.32,.32,.95)]
        for x in(-1.10,1.10):m.box((.17,5.9,.12),irn(GD,1.2),bevel=.02,segs=1,M=X@TR(x,0,.19))
        for y in(-2.05,-.65,.75,2.10):rune(m,X@TR(0,y,.185),.62,int(y*3+s*2+9),0xffb040)
        M=X@TR(-s*.72,-.30,.34);ro(m,[(.17,-.06),(.20,.0),(.12,.10),(0,.12)],(0,0,0),0,10,irn(GD,1.2),M@RX(math.pi/2));m.tube([M@V3(.30*math.sin(a),-.30+.30*math.cos(a),.09) for a in [TAU*i/16 for i in range(17)]],.055,7,irn(GD,1.2),angle=60)
    m.box((.05,5.9,.10),flat3(0x120c08),bevel=0,M=TR(0,3.0,1.78),ao=0)
    for i in range(3):bas(m,(6.4+.9*i,.22,1.0),(0,.12-.20*i,2.6+.85*i),bev=.04)
    return m
def e_link():       # one link of the chain: 2.9 m long, as thick as a man
    m=BM('e_link',.6);P=[];n=26
    for i in range(n+1):a=TAU*i/n;P.append(V3(1.02*math.sin(a),1.28*math.cos(a)+(.42 if math.cos(a)>0 else -.42)*min(1,abs(math.cos(a))*3),0))
    R=lambda co,nn,t:C(0x5e606c)*lerp(.42,1.55,sstep(-.6,.95,nn.y*.6+nn.z*.35-nn.x*.15))*(1+.16*noise(co,2.4))*(1-.35*sstep(.25,.6,noise(co,1.3)))+C(0x6a3a22)*.45*sstep(.25,.6,noise(co,1.3));Q=[p+V3(0,1.7,0) for p in P];rr=.36;V=[]
    for i,p in enumerate(Q[:-1]):t=(Q[i+1]-Q[(i-1)%n]).normalized();u=V3(0,0,1);s=t.cross(u);k=rr*(1+.05*math.sin(i*2.7));V.append([p+(s*math.cos(TAU*j/10)+u*math.sin(TAU*j/10))*k for j in range(10)])
    V.append(V[0]);m.loft(V,R,caps=False,angle=50);bx(m,(.62,.34,.86),(-1.02,1.7,0),0x6e707c,None,.05,irn(0x6e707c,1.3));rune(m,TR(-1.02,1.7,.44),.24,3,0xffb040);return m
def e_seat():       # the Titan's Seat: a throne for something nine metres tall
    m=BM('e_seat',1.0);P=stn(0x4a4a54,.45,1.40,.14,1.4)
    bas(m,(10.4,1.2,7.6),(0,.2,1.0),bev=.14);bas(m,(9.4,1.0,6.6),(0,1.2,.9),bev=.12)
    for i,(w,y,h) in enumerate(((8.6,2.6,1.9),(8.2,4.4,1.7),(8.0,5.75,1.1))):bas(m,(w,h,4.6),(0,y,-.2),bev=.10,q=.95+.05*i)
    bas(m,(8.0,.75,6.0),(0,6.55,1.4),bev=.12,q=1.12)                                      # the seat itself
    for s in(-1,1):
        for i,(w,h,y,z,d) in enumerate(((2.1,2.4,1.5,1.0,5.2),(1.95,2.2,3.8,.9,4.9),(1.8,2.0,5.9,.8,4.6),(1.7,1.6,7.7,.9,4.8))):bas(m,(w,h-.06,d),(s*5.45,y,z),bev=.12,q=.92+.05*i)
        m.loft([[V3(s*5.45+x*w,y,z0+z) for x,z in((-.85,-.45),(.85,-.45),(.85,.45),(-.85,.45))] for y,w,z0 in((8.4,1.0,3.0),(9.0,.92,3.1),(9.6,.72,3.0))],P,angle=20);skull(m,(s*5.45,8.75,3.60),3.6,None,0x5a5a66)
        crackl(m,[(s*4.62,.9,3.55),(s*4.70,2.2,3.42),(s*4.55,3.4,3.38),(s*4.68,4.6,3.2)],.05);crackl(m,[(s*5.9,2.0,3.63),(s*5.6,2.9,3.4),(s*5.9,3.7,3.37)],.04)
    for i,(x,h,w) in enumerate(((-3.6,3.4,.75),(-2.4,4.6,.85),(-1.2,5.6,.92),(0,6.5,1.05),(1.2,5.6,.92),(2.4,4.6,.85),(3.6,3.4,.75))):m.loft([[V3(x+u*w*k,6.2+y,-1.9+v*.62*k) for u,v in((-.62,-1),(.62,-1),(.8,.2),(.5,1),(-.5,1),(-.8,.2))] for y,k in((0,1),(h*.55,.92),(h*.85,.62),(h,.10))],P,angle=18)       # its back: a fan of basalt
    for i in range(5):crackl(m,[(-2.4+1.2*i,7.2,-1.20),(-2.35+1.2*i,8.1,-1.24),(-2.45+1.2*i,8.9+.35*(2-abs(i-2)),-1.28)],.045)
    for i in range(4):bas(m,(3.4-.3*i,.55,1.0),(0,.2+.52*i,5.4-.75*i),bev=.06)
    rune(m,TR(0,4.4,2.13),1.6,7,0xff8a30)
    for i,(x,z,s) in enumerate(((-6.9,3.9,.9),(7.0,3.4,1.1),(-7.1,-.6,1.2),(7.2,-1.0,1.0),(-4.6,5.0,.5),(4.9,5.1,.45))):stone(m,(x,.1,z),(s,s*.75,s*.9),BASL,i+3,RY(i),10,6)
    return m
# ---- the jungle ----
JS=0x9ba585;JD=0x5e6a50
def jst(q=1.0,h=JS):       # old pale stone with moss where it is flat
    P=stn(h,.55,1.22,.15,2);return lambda co,n,t:lerp(P(co,n,t)*q,lerp(C(0x4a7440),C(0x86ae5c),sstep(.4,1,n.y))*(1+.16*noise(co,4)),.66*sstep(.66,.98,n.y+.50*noise(co,1.3)))
def jb(m,s,p,R=None,bev=.05,q=1.0,h=JS):m.box(s,jst(q,h),bevel=bev,segs=1,M=TR(*p)@(R or I4))
def glyph(m,M,s,k,c=JD):       # a square sign cut in a stone face
    f=flat3(c);m.box((s,s,.03),flat3(hx(JS,.86)),bevel=.0,M=M,ao=.6)
    for x,y,w,h in (((0,.30,.7,.12),(-.28,0,.14,.5),(.28,0,.14,.5),(0,-.05,.22,.22)),((0,.28,.66,.12),(0,0,.66,.12),(0,-.28,.66,.12)),((-.2,.12,.26,.36),(.22,.12,.22,.36),(0,-.28,.66,.14)),((0,0,.30,.30),(-.28,.28,.16,.16),(.28,.28,.16,.16),(-.28,-.28,.16,.16),(.28,-.28,.16,.16)))[k%4]:m.box((w*s,h*s,.02),f,bevel=0,M=M@TR(x*s,y*s,.02),ao=0)
def j_pyramid():    # the stepped temple of Itzala: 26 m by 22, five tiers, a stair up its face (+z), the sun over all
    m=BM('j_pyramid',1.1);rn=random.Random(4)
    for i in range(5):
        w,d,y=26-i*5,22-i*4,3*i;jb(m,(w,.55,d),(0,y+.18,0),None,.08,.92);jb(m,(w-.7,1.75,d-.7),(0,y+1.30,0),None,.06,.86,0x8a9474);jb(m,(w-.15,.42,d-.15),(0,y+2.32,0),None,.06,1.02);jb(m,(w+.10,.50,d+.10),(0,y+2.76,0),None,.08,1.08)
        for s in(1,-1):                                                      # panels cut with signs round each tier
            k=max(2,int((w-1.5)/2.3));[glyph(m,TR(-w/2+1.2+(w-2.4)*j/(k-1),y+1.30,s*((d-.7)/2+.012))@(RY(math.pi) if s<0 else I4),1.15,j+i) for j in range(k) if s<0 or abs(-w/2+1.2+(w-2.4)*j/(k-1))>3.3]
            k=max(2,int((d-1.5)/2.6));[glyph(m,TR(s*((w-.7)/2+.012),y+1.30,-d/2+1.2+(d-2.4)*j/(k-1))@RY(s*math.pi/2),1.15,j+i+1) for j in range(k)]
        for sx in(-1,1):
            for sz in(-1,1):jb(m,(1.05,.95,1.05),(sx*(w/2-.52),y+3.42,sz*(d/2-.52)),None,.08,1.0) if i<4 else None
    n=26;zt,zb=3.55,12.9                                                     # the stair
    for i in range(n):u=(i+.5)/n;jb(m,(4.5,15.0/n+.10,(zb-zt)/n+.34),(0,15.0*u-.05,lerp(zb,zt,u)),None,.025,.96+.08*(i%2))
    for s in(-1,1):
        m.loft([[V3(s*2.85+x*.48,y0+dy,z) for x,dy in((-1,-1.6),(1,-1.6),(1,.55),(-1,.55))] for y0,z in((-.3,13.5),(15.1,3.45),(15.1,2.6))],jst(1.05),angle=24);stone(m,(s*2.85,.65,13.7),(.75,.80,.85),(JD,0xc4ccac),5,None,10,7)
        for k in range(3):                                                   # stone cats' heads down the balustrade
            u=.22+.27*k;y,z=15.0*u+.78,lerp(zb,zt,u);jb(m,(1.05,.80,.90),(s*2.85,y,z),None,.12,1.06);[jb(m,(.26,.34,.16),(s*2.85+e*.34,y+.50,z-.05),RZ(-e*.3),.03,1.0) for e in(-1,1)];[m.box((.20,.14,.05),flat3(0x2a3426),bevel=.02,segs=1,M=TR(s*2.85+e*.25,y+.12,z+.45),ao=0) for e in(-1,1)];m.box((.62,.16,.05),flat3(0x2a3426),bevel=.02,segs=1,M=TR(s*2.85,y-.20,z+.45),ao=0)
    GD=0xe0a840;jb(m,(6.6,.5,5.6),(0,15.25,-1),None,.06,1.1)                                                        # the house of the sun on top
    for x in(-2.6,-1.05,1.05,2.6):jb(m,(.62,2.7,.62),(x,16.8,1.05),None,.06,1.05);jb(m,(.62,2.7,.62),(x,16.8,-3.0),None,.06,1.05);bx(m,(.72,.16,.72),(x,17.9,1.05),GD,None,.02,irn(GD,1.2))
    for s in(-1,1):jb(m,(.5,2.7,3.6),(s*2.75,16.8,-1.0),None,.05,.95)
    m.box((4.7,2.6,.2),flat3(0x140f0a),bevel=0,M=TR(0,16.8,-2.6),ao=0);jb(m,(6.7,.6,5.2),(0,18.35,-1),None,.07,1.08);bx(m,(6.9,.16,5.4),(0,18.72,-1),GD,None,.03,irn(GD,1.2))
    for i in range(7):x=-2.7+.9*i;h=1.0+.7*(3-abs(i-3))/3;jb(m,(.62,h,.42),(x,18.8+h/2,-1.6),None,.05,1.0);bx(m,(.66,.12,.46),(x,18.8+h+.03,-1.6),GD,None,.02,irn(GD,1.2))
    PW.lit(m,m.lathe([(0,-.18),(1.05,-.16),(1.22,0),(1.05,.16),(0,.22)],24,lambda co,n,t:lerp(C(0xffb020),C(0xfff0a0),sstep(1.2,0,math.hypot(co.x,co.y-20.35))),M=TR(0,20.35,-1.0)@RX(math.pi/2),angle=40),253)
    for i in range(16):a=TAU*i/16;L=.85 if i%2 else .52;m.loft([[V3(r*math.sin(a)+w*math.cos(a),20.35+r*math.cos(a)-w*math.sin(a),-1.0+z) for w,z in((-q,-.05),(q,-.05),(q,.05),(-q,.05))] for r,q in((1.26,.17),(1.26+L*.6,.10),(1.26+L,.015))],irn(GD,1.25),angle=30)
    for s in(-1,1):ro(m,[(.30,0),(.42,.10),(.70,.40),(.74,.50),(.62,.46),(0,.30)],(s*4.2,15.05,2.3),0,12,irn(GD,1.1));flame(m,(s*4.2,15.45,2.3),2.4,5,seed=5+s)
    for i in range(16):                                                      # creepers hanging from the tiers
        s=1 if i%2 else -1;t=i%4;w,d=26-t*5,22-t*4;x=s*(w/2+.12);z=-d/2+1.2+(d-2.4)*((i*7)%16)/15;y1=3*t+2.7;vine(m,x,z,y1,y1-2.1-.6*(i%3)/2,i);vine(m,x+.03*s,z+.55,y1,y1-1.4,i+30)
    for i in range(10):x=-11.6+2.4*i+(1.2 if i>4 else 0);(abs(x)>4) and vine(m,x,11.15,2.75,.6+.4*(i%3),i+60)
    for i,(x,z,s) in enumerate(((13.6,8,.8),(-13.7,5,.9),(13.5,-6,.7),(-13.4,-8,.8),(6,11.9,.7),(-7,12,.8),(9.5,11.8,.6))):frond_clump(m,x,z,s,i)
    return m
def frond_clump(m,x,z,s,k):[frond(m,i*TAU/7+k,1.0*s,.62*s,.15*s,0x246a34,0x92e064,7,(x,.02,z)) for i in range(7)]
def j_throne():     # the Sleeper: a stone face 14 m high, half swallowed by the jungle, its mouth the way in (+z)
    m=BM('j_throne',1.1);SP=(JD,0xc8d0b0)
    ob=stone(m,(0,5.0,-.3),(8.0,7.2,6.9),SP,8,None,30,18,k=.06,f=1.2,mossy=(0x4a7a38,0x8abc58))
    for v in ob.data.vertices:                                             # the face is flatter than the back of the head
        if v.co.z>5.2:v.co.z=5.2+(v.co.z-5.2)*.35
    P=jst(1.05);F=5.75
    m.loft([[V3(x*w,y,F+d) for x,d in((-1,-.8),(-.6,.10),(0,.35),(.6,.10),(1,-.8),(1,-1.6),(-1,-1.6))] for y,w in((9.55,4.7),(10.0,5.1),(10.9,5.0),(11.4,4.3))],P,angle=24)      # brow
    m.loft([[V3(x*w,y,F-.4+d) for x,d in((-1,-.6),(-.7,q),(.7,q),(1,-.6))] for y,w,q in((9.8,.62,.5),(8.6,.70,1.0),(7.0,1.0,1.65),(6.25,1.35,1.75),(5.9,1.25,1.15))],P,angle=26)                              # nose
    for s in(-1,1):
        m.lathe([(1.35*math.sin(math.pi*i/8),-1.35*math.cos(math.pi*i/8)*.62) for i in range(9)],14,P,M=TR(s*2.65,8.45,F-.75)@Matrix.Diagonal((1.05,1,.62,1)),angle=60)                                    # closed eyes, a line of light under the lids
        PW.lit(m,m.tube([V3(s*2.65+1.30*math.sin(a),8.20-.34*math.cos(a),F-.12+.16*math.cos(a)) for a in [lerp(-1.25,1.25,i/8) for i in range(9)]],.060,5,flat3(0x9aff7a),angle=80,ao=0),253)
        m.loft([[V3(s*(4.3+x*.9),6.3+y*1.1,F-1.6+z) for x,y,z in((-1,-1,.2),(1,-1,-.8),(1,1,-.8),(-1,1,.3))],[V3(s*(4.3+x*.6),6.4+y*.7,F-.95+z) for x,y,z in((-1,-1,.2),(1,-1,-.5),(1,1,-.5),(-1,1,.2))]],P,angle=30)      # cheek
        for y,r in((7.6,1.55),(4.4,1.05)):m.lathe([(r*.55,-.35),(r,-.30),(r,.30),(r*.55,.35),(r*.50,-.2)],20,P,M=TR(s*8.0,y,.6)@RZ(math.pi/2)@RX(.0),angle=30,caps=False)
        ro(m,[(0,-.42),(.72,-.40),(.72,.40),(0,.42)],(s*8.05,7.6,.6),0,16,irn(0x5aa088,1.1),RZ(math.pi/2))
    for y,w,z,h,b in((3.95,3.1,F+.35,.95,1),(-.05,3.3,F+.45,.85,0)):jb(m,(w*2,h,1.7),(0,y+h/2-(0 if b else .35),z-.55),None,.22,1.08)                                                          # lips
    for s in(-1,1):jb(m,(.95,4.2,1.7),(s*2.75,1.9,F-.25),None,.16,1.02)
    m.box((4.6,3.8,.1),lambda co,n,t:lerp(C(0x050604),C(0x18200f),sstep(1.2,2.4,math.hypot(co.x,co.y-1.9))),bevel=0,M=TR(0,1.9,F-.35),ao=0)
    for i in range(6):x=-1.9+.76*i;jb(m,(.60,.62,.42),(x,3.72,F+.35),None,.08,1.2,0xc8ccb0);(i not in(2,3)) and jb(m,(.60,.46,.42),(x,.42,F+.45),None,.08,1.2,0xc8ccb0)
    for i in range(9):a=-1.2+.3*i;x,y=7.0*math.sin(a),11.2+1.9*math.cos(a);jb(m,(1.15,1.7+.5*(4-abs(i-4))/4,.8),(x*.86,y*.99,.6),RZ(-a*.62),.10,1.0);glyph(m,TR(x*.86,y*.99,1.02)@RZ(-a*.62),.8,i)          # a crown of stones
    for i in range(16):a=-1.45+2.9*i/15;x=7.4*math.sin(a);z=lerp(5.3,2.2,abs(a)/1.45);vine(m,x,z,11.2-3.2*abs(a)/1.45,3.4-1.6*((i*5)%4)/4+1.2*(abs(x)<3)*3,i)
    for s in(-1,1):                                                          # roots over its head
        for k in range(3):bole(m,[(s*(2.0+1.6*k),12.4-.8*k,-1.2),(s*(3.2+1.7*k),11.6-1.5*k,2.6),(s*(4.4+1.4*k),7.4-1.0*k,4.4-.6*k),(s*(5.4+1.2*k),2.6,4.3-.7*k),(s*(6.4+1.1*k),-.3,4.9-.6*k)],.42-.06*k,.20,0x4a3a28,0x9a865a,n=8,k=4,roots=0,flare=.3)
    for i,(x,z,s) in enumerate(((5.2,7.2,1.2),(-5.4,7.0,1.3),(7.8,4.2,1.1),(-8.2,3.8,1.2),(3.8,8.0,.8),(-3.9,8.1,.8))):frond_clump(m,x,z,s,i)
    return m
def j_jetty():      # the Landing's jetty, 3 m by 14, its deck at 1.6 over the water
    m=BM('j_jetty',.5);rn=random.Random(3)
    for i in range(28):z=-6.85+.5*i;bx(m,(3.05+rn.uniform(-.12,.12),.12,.455),(rn.uniform(-.04,.04),1.62+rn.uniform(-.012,.012),z),vr(0x8a6238,.12),RY(rn.uniform(-.02,.02)),.018)
    for x in(-1.1,1.1):bx(m,(.20,.24,13.9),(x,1.44,0),TID,None,.02)
    for i in range(5):
        z=-6+3*i;bx(m,(3.0,.22,.22),(0,1.24,z),TID,None,.02)
        for s in(-1,1):h=2.55 if i in(0,2,4) else 1.75;m.tube([V3(s*1.42,-2.4,z),V3(s*1.40,h-.05,z)],lambda u:.17-.02*u,9,wd(0x6a4a2c),angle=60);ro(m,[(.15,0),(.17,.05),(.10,.10),(0,.11)],(s*1.40,h-.05,z),0x8a6238,9);[m.tube([V3(s*1.40+.19*math.sin(a),yy,z+.19*math.cos(a)) for a in [TAU*k/9 for k in range(10)]],.030,5,wd(0xc8a878),angle=60,ao=.5) for yy in(1.80,1.87)] if h>2 else None
    for s in(-1,1):
        for z0 in(-6,0):tb(m,[(s*1.40,2.35,z0),(s*1.46,1.98,z0+3),(s*1.40,2.35,z0+6)],.032,0xc8a878,6,5)
    m.lathe([(.10,0),(.26,.03),(.30,.10),(.26,.17),(.10,.20)],14,wd(0xc8a878),M=TR(.85,1.68,5.7),angle=60);lamp(m,(-1.40,2.62,-6),s=1.7);lamp(m,(1.40,2.62,6),s=1.7)
    for i,(x,z) in enumerate(((1.44,-3.1),(-1.46,.4),(1.46,3.2),(-1.44,-5.2))):vine(m,x,z,1.55,.25,i)
    urn(m,(-.95,1.68,5.9),.62,0xb86a3a,0x3a2a20);return m
def j_post():       # a carved stone with a pale globe on it, at the river's edge
    m=BM('j_post',.4);jb(m,(1.05,.36,1.05),(0,.10,0),None,.05);jb(m,(.80,.24,.80),(0,.38,0),None,.04)
    for i,(y,w) in enumerate(((.95,.62),(1.70,.58),(2.40,.54))):jb(m,(w,.70,w),(0,y,0),RY(.02*(i-1)),.05,.95+.05*i);[glyph(m,RY(a)@TR(0,y,w/2+.008),.44,i+k) for k,a in enumerate((0,math.pi/2,math.pi,-math.pi/2))]
    jb(m,(.80,.16,.80),(0,2.83,0),None,.04,1.1);[m.loft([[V3(.36*math.sin(a+q)*k,y,.36*math.cos(a+q)*k) for q in(-.22,.22)]+[V3(.46*math.sin(a)*k,y,.46*math.cos(a)*k)] for y,k in((2.90,1),(3.15,1.12),(3.45,.95))],jst(1.05),angle=30) for a in [TAU*i/4+.785 for i in range(4)]]
    PW.lit(m,m.lathe([(.44*math.sin(math.pi*i/10),3.36-.44*math.cos(math.pi*i/10)) for i in range(11)],16,lambda co,n,t:lerp(C(0xb8d8e8),C(0xffffff),sstep(-.8,.9,n.y+n.z*.4)),angle=60),254);frond_clump(m,.75,.35,.55,1);frond_clump(m,-.70,-.25,.50,4);vine(m,.30,.30,2.7,1.0,3);vine(m,-.31,.20,2.7,1.5,5);return m
def j_stake():      # a post of the Thorn Stockade, wound with thorns as long as a hand
    m=BM('j_stake',.4)
    for i,(x,z,H,r,t) in enumerate(((0,0,3.95,.24,.0),(-.32,.08,3.35,.19,.06),(.32,.10,3.55,.20,-.05))):
        M=TR(x,-.15,z)@RZ(t);bole(m,[M@V3(0,0,0),M@V3(.02,H*.5,0),M@V3(0,H-.5,0)],r,r*.88,0x4a3c24,0x94804c,n=10,k=2,roots=0,flare=0,ridge=.05);m.loft([[M@V3(q*math.cos(TAU*j/8),y,q*math.sin(TAU*j/8)) for j in range(8)] for q,y in((r*.86,H-.52),(r*.80,H-.44),(.012,H))],lambda co,n,q:C(0xc8b070)*lerp(.66,1.12,sstep(-.6,.9,n.y+n.z*.4)),angle=22)
    Q=spline([V3(.55*math.sin(a),.35+a*.27,.08+.36*math.cos(a)) for a in [i*.9 for i in range(12)]],2);m.tube(Q,.050,6,lambda co,n,t:lerp(C(0x2f4a22),C(0x7a9a44),sstep(-.6,.9,n.y+n.z*.3)),angle=60);rn=random.Random(2)
    for j,p in enumerate(Q[1:-1]):
        d=V3(p.x,rn.uniform(-.1,.5),p.z-.08).normalized();ro(m,[(.034,-.01),(0,.30)],tuple(p),0,4,lambda co,n,t:lerp(C(0x6a5a2a),C(0xe8dca0),sstep(.05,.3,(co-p).length)),V3(0,1,0).rotation_difference(d).to_matrix().to_4x4())
        if j%3==0:e=V3(d.z,.3,-d.x);PW.leafy(m,raw(m,[p,p+e*.16+d*.05+V3(0,.05,0),p+e*.30+d*.10,p+e*.12+d*.14-V3(0,.04,0)],[(0,1,2),(0,2,3),(0,2,1),(0,3,2)],lambda co,n,t:lerp(C(0x3a6a2a),C(0x9ac858),sstep(-.6,.9,n.y))))
    frond_clump(m,.55,.40,.42,2);return m
def j_cage():       # a cage of the Stockade, 2.6 m square: 0 the leaf roof
    m=BM('j_cage',.5);rn=random.Random(5)
    for sx in(-1,1):
        for sz in(-1,1):tb(m,[(sx*1.25,-.15,sz*1.25),(sx*1.25,2.45,sz*1.25)],.11,TID,8,1)
    for y in(.12,1.25,2.36):
        for s in(-1,1):tb(m,[(-1.42,y,s*1.25),(1.42,y,s*1.25)],.075,TIM,7,1);tb(m,[(s*1.25,y+.08,-1.42),(s*1.25,y+.08,1.42)],.075,TIM,7,1)
    for i in range(7):
        x=-.95+.317*i
        for s in(-1,1):tb(m,[(x,-.05,s*1.25),(x+rn.uniform(-.03,.03),2.45,s*1.25)],.045,vr(0x9a8048,.10),6,1);tb(m,[(s*1.25,-.05,x),(s*1.25,2.45,x+rn.uniform(-.03,.03))],.045,vr(0x9a8048,.10),6,1)
    for sx in(-1,1):
        for sz in(-1,1):[m.tube([V3(sx*1.25+.15*math.sin(a),y+.05*math.sin(a*2),sz*1.25+.15*math.cos(a)) for a in [TAU*k/8 for k in range(9)]],.026,4,wd(0xc8a878),angle=60,ao=.4) for y in(1.28,2.40)]
    Z=zp(.62,1.16,.10,3)
    for r in range(3):                                                       # leaves laid in three rows down each side
        for s in(-1,1):
            y0,y1,x0,x1=3.25-.30*r,2.80-.34*r,.0+.62*r,.95+.60*r;R=[]
            for k,(yy,xx) in enumerate(((y0+.10-.05*r,x0),((y0+y1)/2+.07,(x0+x1)/2),(y1,x1))):R.append([V3(s*(xx+(.09 if k==2 and i%2 else 0)),yy-(.10 if k==2 and i%2 else 0),-1.75+3.5*i/12) for i in range(13)])
            m.loft(R,lambda co,n,t:Z(co,n,t)*(1.08 if t%2 else .88),closed=False,caps=False,angle=30,zone=0);orient(m.parts[-1][0],V3(s*.5,1,0));m.loft([[p-V3(s*.012,.045,0) for p in q] for q in R],lambda co,n,t:C(0x8a7a4a)*(.92 if t%2 else .72),closed=False,caps=False,angle=30,ao=.3);orient(m.parts[-1][0],V3(-s*.5,-1,0))
    tb(m,[(0,3.34,-1.85),(0,3.34,1.85)],.085,TIM,7,1);[tb(m,[(-.16,3.55,z),(.22,3.05,z)],.035,TIM,5,1) for z in(-1.2,0,1.2)];[tb(m,[(.16,3.55,z),(-.22,3.05,z)],.035,TIM,5,1) for z in(-1.2,0,1.2)]
    for i in range(24):a=rn.random()*TAU;q=rn.uniform(.1,1.05);p=V3(q*math.sin(a),.03,q*math.cos(a));b=rn.random()*TAU;s=V3(math.cos(b),0,math.sin(b));raw(m,[p-s*.22,p-s*.22+V3(s.z,0,-s.x)*.03,p+s*.22+V3(0,.03,0)],[(0,1,2),(0,2,1)],flat3(0xd8c070))
    return m
def j_pit():        # the rim of the pit, woven, 10 m across, with the bones of an argument in it
    m=BM('j_pit',.5);n=34;rn=random.Random(7)
    for k,(dy,ph) in enumerate(((.16,0),(.40,.5),(.64,0))):m.tube([V3((5+.10*math.sin(TAU*i/n*17+ph*math.pi))*math.sin(TAU*i/n),dy+.03*math.sin(i*1.7),(5+.10*math.sin(TAU*i/n*17+ph*math.pi))*math.cos(TAU*i/n)) for i in range(n+1)],.125,7,wd(vr(0x8a7444,.10)),angle=60)
    for i in range(17):a=TAU*(i+.5)/17;tb(m,[(5*math.sin(a),-.2,5*math.cos(a)),(5.05*math.sin(a),1.05+.12*math.sin(i*2),5.05*math.cos(a))],.10,TID,7,1);ro(m,[(.10,0),(0,.24)],(5.05*math.sin(a),1.03+.12*math.sin(i*2),5.05*math.cos(a)),0,6,flat3(0xc8b070))
    m.lathe([(0,.03),(4.7,.05),(4.85,.02)],26,lambda co,n_,t:lerp(C(0xa8885a),C(0x7a5a3a),sstep(.0,.5,noise(co,.9)))*(1+.10*noise(co,3)),angle=60,caps=False)
    for i in range(9):a=i*2.4;q=.8+3.4*((i*5)%9)/9;PW.lit(m,plate(m,[(-.35,-.10),(.3,-.14),(.38,.06),(-.2,.13)],0,.012,flat3(0x6a4028),M=TR(q*math.sin(a),.055,q*math.cos(a))@RY(i)@RX(-math.pi/2),bevel=0,ao=0) or m.parts[-1][0],255)
    from p_dun import bone;[bone(m,V3(*a),V3(*b),.030) for a,b in(((2.9,.09,1.2),(3.3,.10,.8)),((-2.6,.09,-2.4),(-2.2,.09,-2.8)))];skull(m,(-3.1,.10,1.9),1.2,RY(.8));tb(m,[(1.6,.10,-3.2),(2.9,.12,-2.4)],.030,TIM,6,1);ro(m,[(.05,0),(0,.34)],(2.9,.12,-2.4),0,5,irn(),V3(0,1,0).rotation_difference(V3(1.3,.02,.8).normalized()).to_matrix().to_4x4())
    return m
def j_torch():      # a bowl of fire on a carved pole
    m=BM('j_torch',.3);jb(m,(.62,.20,.62),(0,.06,0),None,.04);m.tube(spline([V3(0,.1,0),V3(.02,1.3,0),V3(0,2.5,0)],3),lambda u:.13-.03*u,9,wd(0x6a4a2c),angle=60)
    for y,c in((.55,0xc83c39),(1.25,0xe0a840),(1.95,0x3a8a70)):m.lathe([(.125,y-.09),(.155,y-.06),(.155,y+.06),(.125,y+.09)],10,irn(c,.8),caps=False,angle=30)
    for i in range(3):a=TAU*i/3;tb(m,[(.08*math.sin(a),2.30,.08*math.cos(a)),(.24*math.sin(a),2.45,.24*math.cos(a)),(.30*math.sin(a),2.72,.30*math.cos(a))],.025,0xb8863a,5,3,brs())
    ro(m,[(.10,2.48),(.22,2.56),(.37,2.80),(.40,2.98),(.34,2.96),(.18,2.72),(0,2.68)],(0,0,0),0,14,brs(0xc8923e));flame(m,(0,2.84,0),1.75,5,seed=4);[lf(m,(.13*math.sin(a),2.18,.13*math.cos(a)),(math.sin(a),-.7,math.cos(a)),(0,1,0),.42,.07,0xc83c39,0xffb060) for a in [TAU*i/6 for i in range(6)]];return m
def j_moon():       # the Moon Temple: a ring of pale pillars 15 m across on a round floor, open to the sky
    m=BM('j_moon',.9);MS=0xc6c6dc;P0=stn(MS,.60,1.10,.08,1.5);P=lambda co,nn,t:P0(co,nn,t)*lerp(1.0,.78,sstep(.55,1,nn.y)*(1 if co.y<1.3 else .4));n=12      # flat stone in full sun would come out white
    def ring(r0,r1,y,k,h,q=1.0):
        for i in range(k):
            a0,a1=TAU*i/k+.006,TAU*(i+1)/k-.006;st=3;L=[(r1*math.sin(lerp(a0,a1,j/st)),-r1*math.cos(lerp(a0,a1,j/st))) for j in range(st+1)]+[(r0*math.sin(lerp(a1,a0,j/st)),-r0*math.cos(lerp(a1,a0,j/st))) for j in range(st+1)];u=q*(.94+.10*((i*7)%5)/5);plate(m,L,-h,0,lambda co,nn,t,u=u:P(co,nn,t)*u,M=TR(0,y,0)@RX(-math.pi/2),bevel=.03)
    ring(9.3,10.3,.26,28,.6);ring(8.8,9.75,.52,26,.6);ring(8.3,9.25,.78,24,.6);ring(4.6,8.75,1.02,24,.8);ring(2.2,4.55,1.03,16,.8,1.05);ring(1.15,2.15,1.04,8,.8,.92)
    PW.lit(m,m.lathe([(0,1.10),(1.0,1.09),(1.12,1.04)],24,lambda co,nn,t:lerp(C(0xffffff),C(0xa8c8ff),sstep(0,1.1,math.hypot(co.x,co.z))),caps=False,angle=60),253);m.lathe([(1.10,1.0),(1.12,1.16),(1.34,1.18),(1.38,1.0)],24,irn(0xb8bcd0,1.2),caps=False,angle=30)
    for i in range(n):
        a=TAU*i/n;x,z=7.5*math.cos(a),7.5*math.sin(a);R=RY(math.atan2(-x,-z));X=TR(x,1.0,z)@R;N=16
        m.box((1.25,.28,1.25),P,bevel=.05,segs=1,M=X@TR(0,.12,0));m.lathe([(.60,.24),(.62,.34),(.52,.44),(.46,.52)],16,P,M=X,caps=False,angle=40)
        m.loft([[X@V3(r*(1 if j%2 else .90)*math.cos(TAU*j/N),y,r*(1 if j%2 else .90)*math.sin(TAU*j/N)) for j in range(N)] for y,r in((.50,.45),(2.6,.42),(4.55,.385))],P,caps=False,angle=30);m.lathe([(.40,4.50),(.48,4.62),(.62,4.80),(.64,4.92),(0,4.92)],16,P,M=X,caps=False,angle=40);m.box((1.25,.20,1.25),P,bevel=.04,segs=1,M=X@TR(0,5.0,0))
        ph=(i/12)*TAU                                                          # over each pillar the moon, as old as its place in the ring
        M=X@TR(0,5.80,.66);ro(m,[(.44,-.04),(.44,.02),(.38,.045),(0,.045)],(0,0,0),0,20,flat3(0x3a4468),M@RX(math.pi/2),caps=False);k=math.cos(ph);s=1 if ph<math.pi else -1;pts=[(s*.37*math.sin(b),.37*math.cos(b)) for b in [math.pi*j/12 for j in range(13)]]+[(s*.37*k*math.sin(b),.37*math.cos(b)) for b in [math.pi*(12-j)/12 for j in range(1,12)]]
        if i:PW.lit(m,raw(m,[M@V3(x_,y_,.052) for x_,y_ in pts],[(j,j+1,len(pts)-1-j) if True else 0 for j in range(0,12)]+[(j+1,len(pts)-2-j,len(pts)-1-j) for j in range(0,11)] if s*1<0 else [(j,len(pts)-1-j,j+1) for j in range(0,12)]+[(j+1,len(pts)-1-j,len(pts)-2-j) for j in range(0,11)],flat3(0xf4f8ff)),253)
    K=48                                                                       # the ring they carry
    for r0,r1,y0,y1 in((6.92,8.08,6.10,6.52),(6.80,8.20,6.52,6.72),(7.05,7.95,6.72,6.95)):m.loft([[V3(r*math.sin(TAU*i/K),y,r*math.cos(TAU*i/K)) for i in range(K)] for r,y in((r0,y0),(r1,y0),(r1,y1),(r0,y1),(r0,y0))],P,caps=False,angle=30)
    m.loft([[V3(r*math.sin(TAU*i/K),y,r*math.cos(TAU*i/K)) for i in range(K)] for r,y in((8.21,6.57),(8.26,6.62),(8.21,6.67))],irn(0x8a94c0,1.3),caps=False,angle=30)
    for i in range(12):a=TAU*(i+.5)/12;ro(m,[(.16,0),(.18,.06),(.08,.16),(.12,.26),(.03,.42),(0,.62)],(7.5*math.cos(a),6.95,7.5*math.sin(a)),0,10,irn(0xb8bcd0,1.3))
    for i in range(5):a=(.7,2.0,3.6,4.6,5.7)[i];frond_clump(m,10.7*math.sin(a),10.7*math.cos(a),.9,i);vine(m,8.05*math.sin(a+.1),8.05*math.cos(a+.1),6.1,3.6-.4*(i%3),i)
    return m
def j_altar():      # an altar with a green light growing in it, 3 m by 2
    m=BM('j_altar',.4);jb(m,(3.35,.32,2.35),(0,.08,0),None,.06);jb(m,(2.75,.62,1.75),(0,.55,0),None,.05,.88);jb(m,(3.10,.26,2.10),(0,1.0,0),None,.05,1.08)
    for i,x in enumerate((-.95,0,.95)):glyph(m,TR(x,.55,.885),.48,i);glyph(m,TR(x,.55,-.885)@RY(math.pi),.48,i+2)
    m.lathe([(.62,1.12),(.70,1.18),(.62,1.24),(.48,1.18),(0,1.15)],16,jst(1.05),caps=False,angle=40);rn=random.Random(4)
    PW.lit(m,m.lathe([(0,1.18),(.26,1.24),(.40,1.50),(.36,1.78),(.16,2.06),(0,2.20)],12,lambda co,n,t:lerp(C(0x3ac84a),C(0xe8ffb0),sstep(1.2,2.1,co.y)),deform=lambda v,a:V3(v.x*(1+.07*math.sin(a*5)),v.y,v.z*(1+.07*math.sin(a*5))),angle=60),253)
    for i in range(6):a=TAU*i/6;bole(m,[(1.15*math.sin(a),1.12,.85*math.cos(a)),(.62*math.sin(a+.3),1.28+.1*(i%2),.55*math.cos(a+.3)),(.44*math.sin(a+.7),1.62,.44*math.cos(a+.7)),(.22*math.sin(a+1.1),2.02,.22*math.cos(a+1.1))],.065,.016,0x3a4a24,0x8a9a50,n=6,k=3,roots=0,flare=.3);[lf(m,(.55*math.sin(a+q),1.32,.50*math.cos(a+q)),(math.sin(a+q),.5,math.cos(a+q)),(0,1,0),.32,.09,0x2f7a34,0x9aec6a) for q in(.1,.6)]
    for x,z,q in((-1.55,1.0,.2),(1.5,-.95,1.2)):vine(m,x,z,1.05,.15,int(q*5));frond_clump(m,x*1.15,z*1.2,.6,int(q*7))
    return m
def j_shrine():     # the Sun Shrine: a squat stone house 6 m square, half under the vines, the way down in its face (+z)
    m=BM('j_shrine',.8);jb(m,(6.8,.5,6.8),(0,.05,0),None,.08)
    for i in range(3):W=6.0-.12*i;y=.30+.88*i;jb(m,(W,.86,1.4),(0,y+.43,-2.3),None,.05,.92+.05*i);[jb(m,(1.75,.86,W-1.2),(s*(W/2-.875),y+.43,.45),None,.05,.92+.05*((i+s)%2)) for s in(-1,1)];jb(m,(W-3.3,.86,.9),(0,y+.43,-1.3),None,.05,.8)
    jb(m,(6.35,.46,6.35),(0,3.12,0),None,.07,1.06);jb(m,(5.2,.62,5.2),(0,3.60,0),None,.07,.92);jb(m,(5.5,.24,5.5),(0,4.00,0),None,.05,1.08)
    m.box((2.55,2.75,.1),flat3(0x0a0c08),bevel=0,M=TR(0,1.62,1.2),ao=0);[jb(m,(2.4,.20,.60),(0,.30-.02*i,2.75-.55*i),None,.03,1.0-.12*i) for i in range(3)]
    for s in(-1,1):jb(m,(.55,2.75,.62),(s*1.42,1.60,3.05),None,.06,1.1);[glyph(m,TR(s*1.42,.85+.72*k,3.37),.42,k+(s>0)) for k in range(3)];jb(m,(.75,.28,.80),(s*1.42,3.02,3.05),None,.04,1.12)
    jb(m,(3.9,.62,.72),(0,3.35,3.05),None,.07,1.1);GD=0xe0a840
    PW.lit(m,m.lathe([(0,-.06),(.50,-.06),(.56,0),(.50,.06),(0,.10)],18,lambda co,n,t:lerp(C(0xffb020),C(0xfff0a0),sstep(.55,0,math.hypot(co.x,co.y-4.55))),M=TR(0,4.55,3.0)@RX(math.pi/2),angle=40),253)
    for i in range(12):a=TAU*i/12;L=.42 if i%2 else .26;m.loft([[V3(r*math.sin(a)+w*math.cos(a),4.55+r*math.cos(a)-w*math.sin(a),3.0+z) for w,z in((-q,-.03),(q,-.03),(q,.03),(-q,.03))] for r,q in((.58,.09),(.58+L,.01))],irn(GD,1.25),angle=30)
    jb(m,(1.5,.75,.55),(0,3.95,2.72),None,.06,1.0)
    for i in range(18):s=(i%3)-1;t=((i*5)%9)/8;x,z=(s*3.24,-2.9+5.6*t) if s else (-2.9+5.8*t,3.24);(s or abs(x)>1.9) and vine(m,x,z,3.35,.7+.9*((i*3)%4)/4,i)
    bole(m,[(-2.2,4.1,-1.5),(-3.1,3.7,.2),(-3.5,1.9,1.2),(-3.9,-.2,1.9)],.30,.16,0x4a3a28,0x9a865a,n=8,k=4,roots=0,flare=.3);bole(m,[(1.6,4.1,-2.2),(2.9,3.8,-1.6),(3.5,2.0,-1.3),(4.0,-.2,-.9)],.26,.14,0x4a3a28,0x9a865a,n=8,k=4,roots=0,flare=.3)
    for i,(x,z,s) in enumerate(((3.9,2.8,.9),(-3.8,3.2,1.0),(2.6,4.0,.6),(-3.9,-2.4,.9))):frond_clump(m,x,z,s,i)
    return m
