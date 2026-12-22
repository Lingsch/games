# What stands in the middle of each far town (Build 16.39): one great landmark to a land, on a pillar no wider than 1.6 m so that people can
# walk round it. After js/civic.js (capital), which still draws the plain ones for far off.
from p_far3 import *
import p_kit as PK
glo=lambda m,ob:PK.lit(m,ob,253)
win_=lambda m,ob:PK.lit(m,ob,254)
PRL=0xffefcd;BRZ=0xbe6531;JADE=0x249987;RED=0xc83c39;INK=0x323043;BLU=0x295890;ICE=0x89e5ff;WOOD=0x7a4630
ng=lambda n,r,y,ph=.5:[V3(r*math.sin(TAU*(i+ph)/n),y,r*math.cos(TAU*(i+ph)/n)) for i in range(n)]
def shaft(m,y,c,trim=GOLD,kind=0,n=8,r0=1.30,r1=1.02,ribs=1):
    P=wd(c) if kind else ST(c);m.loft([ng(n,1.60,-1.4),ng(n,1.60,.22),ng(n,1.52,.30),ng(n,1.48,.52),ng(n,1.36,.62)],ST(hx(c,.8)) if not kind else wd(hx(c,.8)),angle=20,bevel=.03,segs=1);m.loft([ng(n,r0,.55),ng(n,(r0+r1)/2,y*.5),ng(n,r1,y-.45),ng(n,r1,y)],P,angle=20,caps=False)
    for yy,q in((.66,1.05),(y*.5,1.05),(y-.40,1.06)):r=lerp(r0,r1,(yy-.55)/(y-1))*q;m.loft([ng(n,r,yy-.09),ng(n,r+.06,yy-.05),ng(n,r+.06,yy+.05),ng(n,r,yy+.09)],irn(trim,1.1),caps=False,angle=20)
    if ribs:
        for i in range(n):a=TAU*(i+.5)/n;m.tube([V3((r0+.02)*math.sin(a),.6,(r0+.02)*math.cos(a)),V3((r1+.02)*math.sin(a),y-.2,(r1+.02)*math.cos(a))],.075,6,irn(trim,1.0),angle=50)
        for i in range(n):a=TAU*i/n;r=lerp(r0,r1,.25)*math.cos(math.pi/n);plate(m,[(-.20,-y*.16),(.20,-y*.16),(.20,y*.12),(0,y*.16),(-.20,y*.12)],0,.03,ST(hx(c,1.12)) if not kind else wd(hx(c,1.12)),M=RY(a)@TR(0,y*.29,r+.035)@RX(-math.atan2((r0-r1),y)),bevel=.008)
def corbel(m,y0,y1,r0,r1,c,n=8,kind=0):
    P=wd(c) if kind else ST(c);m.loft([ng(n,r0,y0),ng(n,lerp(r0,r1,.30),lerp(y0,y1,.45)),ng(n,r1*.94,y1-.10),ng(n,r1,y1),ng(n,r1,y1+.10)],P,angle=20)
    for i in range(n):a=TAU*(i+.5)/n;m.tube(spline([V3(r0*1.02*math.sin(a),y0,r0*1.02*math.cos(a)),V3(lerp(r0,r1,.34)*math.sin(a),lerp(y0,y1,.42),lerp(r0,r1,.34)*math.cos(a)),V3(r1*.97*math.sin(a),y1-.05,r1*.97*math.cos(a))],4),.10,6,irn(GOLD,1.0) if not kind else wd(hx(c,.7)),angle=50)
def rail(m,y,r,h=.85,n=8,c=WOOD,per=4,trim=None):
    for i in range(n):
        a0,a1=TAU*(i+.5)/n,TAU*(i+1.5)/n;p,q=[V3(r*math.sin(a),y,r*math.cos(a)) for a in(a0,a1)];tb(m,[p+V3(0,h,0),q+V3(0,h,0)],.065,c,7,1);tb(m,[p+V3(0,.16,0),q+V3(0,.16,0)],.045,c,6,1);bx(m,(.17,h+.14,.17),(p.x,y+h/2+.05,p.z),c,RY(a0),bev=.02);ball(m,.10,brs() if trim is None else irn(trim),M=TR(p.x,y+h+.18,p.z),seg=8,rows=5)
        for k in range(1,per):s=p.lerp(q,k/per);tb(m,[s+V3(0,.16,0),s+V3(0,h,0)],.030,c,5,1)
def posts(m,y,r,h,c,n=8,br=1,R=.13):
    for i in range(n):
        a=TAU*(i+.5)/n;x,z=r*math.sin(a),r*math.cos(a);ro(m,[(R*1.5,0),(R*1.5,.10),(R,.20),(R*.9,h-.25),(R*1.35,h-.12),(R*1.5,h)],(x,y,z),c,10,caps=False)
        if br:
            for s in(-1,1):t=V3(math.cos(a),0,-math.sin(a))*s;tb(m,[V3(x,y+h-.75,z),V3(x,y+h-.30,z)+t*.18,V3(x,y+h-.03,z)+t*.55],.05,c,6,3)
def roof8(m,y,r,h,c,n=8,rows=6,up=.30,fin=1,ridge=None,seg=6,cur=1.45):
    Pz=lambda q:(lambda co,nn,t:C(c)*(lerp(.58,1.16,sstep(-.7,.9,nn.y))*q*(1+.06*noise(co,4))));K=n*seg
    def pt(i,t,l=0):
        a=TAU*(i/seg+.5)/n;f=(i%seg)/seg;ap=math.cos(math.pi/n)/math.cos((f-.5)*TAU/n);k=1-t*.97;co=(abs(f-.5)*2)**4;return V3(r*k*ap*math.sin(a),y+h*t**cur+up*co*(1-t)**3+l,r*k*ap*math.cos(a))
    for q in range(rows):t0,t1=q/rows,min(1,(q+1)/rows+.03);m.loft([[pt(i,t0) for i in range(K)],[pt(i,t0,.11) for i in range(K)],[pt(i,t1,.06) for i in range(K)]],lambda co,nn,t:Pz(1.10 if t%2 else .92)(co,nn,t),caps=False,angle=28)
    m.loft([[pt(i,0) for i in range(K)][::-1],[pt(i,.55,-.12) for i in range(K)][::-1]],wd(0x5a3424),caps=False,angle=28)
    for i in range(n):m.tube([pt(i*seg,t,.13) for t in [k/8 for k in range(9)]],.085,6,Pz(1.18) if ridge is None else irn(ridge),angle=60);p=pt(i*seg,0,.12);ro(m,[(.08,0),(.12,.07),(.04,.20),(0,.34)],tuple(p),GOLD,7,brs())
    if fin:finial(m,(0,y+h+.0,0),1+.12*r)
    return y+h
def finial(m,p,s=1,c=GOLD):ro(m,[(.22*s,-.06*s),(.26*s,.06*s),(.12*s,.20*s),(.18*s,.34*s),(.20*s,.46*s),(.06*s,.60*s),(.05*s,1.05*s),(0,1.25*s)],p,c,12,irn(c,1.2))
def orient(ob,d):
    if sum(p.normal.dot(d)*p.area for p in ob.data.polygons)<0:ob.data.flip_normals()
def cloth(m,P,c,back=None,th=.02):           # a grid of points, both sides
    d=(P[0][-1]-P[0][0]+P[-1][-1]-P[-1][0]).cross(P[-1][0]-P[0][0]+P[-1][-1]-P[0][-1])
    PT=lambda k:(lambda co,n,t:(c(co) if callable(c) else C(c))*lerp(.66,1.10,sstep(-.7,.9,n.y*.5+n.z*.6+.1))*k);m.loft(P,PT(1),closed=False,caps=False,angle=60);orient(m.parts[-1][0],d);m.loft([list(r) for r in P],PT(.90),closed=False,caps=False,angle=60);orient(m.parts[-1][0],-d)
def hang(m,p,w,h,c,seed=0,tail=1,M=None,n=5):    # a banner hanging from its top edge, swallow-tailed
    R=[]
    for j in range(n+1):
        u=j/n;row=[]
        for i in range(5):x=-w/2+w*i/4;row.append((M or I4)@V3(p[0]+x*(1-.12*u),p[1]-h*u-(0 if not tail else (.16*h*u**6*(1-abs(i-2)/2)*-1)),p[2]+.10*math.sin(u*4+i*.9+seed)*u))
        R.append(row)
    cloth(m,R,c)
def bigbell(m,p,s):
    ro(m,[(.96*s,0),(1.0*s,.04*s),(.92*s,.20*s),(.70*s,.55*s),(.58*s,.95*s),(.50*s,1.25*s),(.34*s,1.42*s),(0,1.48*s)],p,GOLD,28,irn(0xd8963a,1.2));[m.lathe([(r*s,(y-.03)*s),((r+.03)*s,y*s),(r*s,(y+.03)*s)],28,brs(),M=TR(*p),caps=False,angle=40) for r,y in((.945,.14),(.63,.78),(.55,1.10))];m.lathe([(.0,.02*s),(.90*s,.02*s)],24,flat3(0x3a2414),M=TR(*p),caps=False,ao=0) if 0 else None;tb(m,[(p[0],p[1]+1.2*s,p[2]),(p[0],p[1]-.10*s,p[2])],.05*s,INK,6,1);ball(m,.17*s,irn(0x5a4a40),M=TR(p[0],p[1]-.12*s,p[2]),seg=10,rows=7)
def lantern(m,p,s,c0=0xffa03a,c1=0xfff0a8,cage=INK,n=6):
    if s<.45:
        win_(m,ro(m,[(.30*s,0),(.80*s,.35*s),(.80*s,1.1*s),(.35*s,1.6*s)],p,c0,7,lambda co,nn,t:lerp(C(c1),C(c0),sstep(.1,1.0,abs((co.y-p[1])/s-.75))),caps=False));ro(m,[(.10*s,-.16*s),(.45*s,-.08*s),(.40*s,.05*s)],p,cage,6,irn(cage),caps=False);ro(m,[(.45*s,1.52*s),(.42*s,1.66*s),(.08*s,1.95*s)],p,cage,6,irn(cage),caps=False);return
    win_(m,ro(m,[(0,0),(.62*s,.02*s),(.80*s,.55*s),(.74*s,1.25*s),(.45*s,1.62*s),(0,1.64*s)],p,c0,n*2,lambda co,nn,t:lerp(C(c1),C(c0),sstep(.1,1.0,abs((co.y-p[1])/s-.75)))));ro(m,[(.30*s,-.18*s),(.66*s,-.10*s),(.70*s,.04*s),(0,.05*s)],p,cage,n*2,irn(cage));ro(m,[(.62*s,1.56*s),(.70*s,1.62*s),(.30*s,1.92*s),(.08*s,2.0*s),(0,2.02*s)],p,cage,n*2,irn(cage))
    for i in range(n):a=TAU*i/n;m.tube([V3(p[0]+q*s*math.sin(a),p[1]+y*s,p[2]+q*s*math.cos(a)) for q,y in((.68,0),(.84,.55),(.78,1.25),(.60,1.62))],.035*s,5,irn(cage),angle=60)
    m.tube([V3(p[0]+.835*s*math.sin(a),p[1]+.62*s,p[2]+.835*s*math.cos(a)) for a in [TAU*i/18 for i in range(19)]],.030*s,5,irn(cage),angle=60)
def c_frost():
    m=M_('c_frost');shaft(m,6,0x5a7a9a,ICE);BN=lambda co,n,t:C(0xf4ecd8)*lerp(.60,1.06,sstep(-.7,.9,n.y*.6+n.z*.5+.1))*(1+.06*noise(co,2))
    for i in range(5):tb(m,[(-5.2,6.0,-.92+.46*i),(5.2,6.02,-.92+.46*i)],.27,vr(0x7a5236,.12),10,1)
    for x in(-4.4,-1.5,1.5,4.4):bx(m,(.34,.20,2.5),(x,6.34,0),0x5a3a26,bev=.03);bx(m,(.20,.62,2.44),(x,6.04,0),IR,paint=irn(),bev=.03)
    for s in(-1,1):tb(m,[(s*.9,4.3,0),(s*2.0,4.9,0),(s*3.1,5.8,0)],.20,0x5a3a26,8,3)
    for s in(-1,1):
        for i in range(4):x=s*(1.45+i*1.12);H=9.2-.55*i;m.tube(spline([V3(x,6.2,0),V3(x+s*.95,8.6,.05),V3(x+s*.75,11.2,.1),V3(x-s*.35,6.2+H,.15)],6),lambda u,i=i:(.30-.02*i)*(1-.62*u)+.09*(u<.05),9,BN,angle=60);glo(m,ro(m,[(.0,-.25),(.20,.0),(.14,.75),(0,1.35)],(x-s*.35,6.2+H-.1,.15),0,6,lambda co,n,t:lerp(C(0x4aa8d8),C(0xf4ffff),sstep(-.6,.8,n.y+n.z*.5-n.x*.3)),angle=12));m.lathe([(.36,-.12),(.40,0),(.36,.12)],10,irn(),M=TR(x+s*.05,6.7,0)@RZ(-s*.35),caps=False,angle=40)
    for z in(-1,1):m.tube([V3(2.45*math.sin(a),10.2+2.45*math.cos(a),z*.55) for a in [TAU*i/40 for i in range(41)]],.21,8,wd(0x2f5a86),angle=60);[ball(m,.17,brs(),M=TR(2.45*math.sin(a),10.2+2.45*math.cos(a),z*.76),seg=9,rows=6) for a in [TAU*i/12 for i in range(12)]]
    glo(m,ball2(m,1.55,lambda co,n,t:lerp(C(0x2a78a8),C(0xc4e0ec),sstep(-.8,.95,n.y*.6+n.z*.5+.4*noise(co,1.0))),TR(0,10.2,0)));[tb(m,[(1.45*math.sin(a),10.2+1.45*math.cos(a),0),(2.35*math.sin(a),10.2+2.35*math.cos(a),0)],.10,IR,6,1,irn()) for a in [TAU*(i+.5)/6 for i in range(6)]]
    rn=random.Random(3)
    for i in range(18):x=-5.0+10.0*(i+.5)/18;L=rn.uniform(.35,1.0);z=(-1.05,1.05)[i%2];ro(m,[(0,0),(.09,.03),(0,-L)][::-1] if 0 else [(0,-L),(.05,-L*.45),(.10,0),(0,.04)],(x,5.86,z),0xd8f4ff,6,lambda co,n,t:lerp(C(0x9ad0ea),C(0xffffff),sstep(-.5,.9,n.y+n.z)))
    return m
def c_storm():
    m=M_('c_storm');W_=wd(0x7a4c30);m.lathe([(1.58,-1.4),(1.58,.18),(1.48,.30),(1.20,.38)],8,ST(0x6a6a74),angle=20,caps=False);m.tube([V3(0,y,0) for y in(.2,1.2,5,10,15,20.4)],lambda u:.82-.52*u,14,W_,angle=60)
    for y in(.9,1.5,4.2,4.5,9.0,12.6,16.6):r=.86-.52*(y/20.4)+.03;m.lathe([(r,y-.13),(r+.05,y-.09),(r+.05,y+.09),(r,y+.13)],14,irn(),caps=False,angle=30)
    m.lathe([(1.28,2.0),(1.34,2.05),(1.34,2.22),(.7,2.24)],16,wd(0x5a3a26),caps=False,angle=30);[tb(m,[(1.18*math.sin(a),1.85,1.18*math.cos(a)),(1.18*math.sin(a),2.62,1.18*math.cos(a))],.05,OAK,6,1) for a in [TAU*i/12 for i in range(12)]];[m.tube([V3(1.18*math.sin(a)+.13*math.sin(b),1.95-.10*k,1.18*math.cos(a)+.13*math.cos(b)) for b in [TAU*j/8 for j in range(9)]],.035,5,wd(0xd0b07a),angle=60) for a in [TAU*i/12 for i in range(0,12,2)] for k in range(3)]
    for i in range(3):
        y=8.2+i*4.1;w=5.8-i*1.25;tb(m,[(-w,y,0),(0,y+.16,0),(w,y,0)],lambda u:.24-.12*abs(u-.5)*2,0x5a3a26,9,4);tb(m,[(-w*.9,y+3.0,0),(0,y+3.1,0),(w*.9,y+3.0,0)],lambda u:.15-.07*abs(u-.5)*2,0x5a3a26,8,4) if i==2 else None
        for s in(-1,1):          # the storm sails: a triangle to each side, bellied out
            col=(RED if (s==1)!=bool(i%2) else 0xf4e6c8);R=[]
            for j in range(8):v=j/7;x1=s*lerp(w*.96,.75,v);x0=s*(.62);yy=y+.22+3.5*v;R.append([V3(lerp(x0,x1,k/5),yy+.05*math.sin(k*2+j),.12+.95*math.sin(math.pi*k/5*.92)*math.sin(math.pi*min(1,v*.8+.18))) for k in range(6)])
            cloth(m,R,col);tb(m,[(s*w*.96,y+.2,.1),(s*.72,y+3.75,.1)],.035,CRM,5,1);m.tube([V3(s*w*.93,y-.05,0),V3(s*.6,y-2.9,.0)],.07,6,wd(0x5a3a26),angle=50)
    for s in(-1,1):                                               # shrouds, with their rungs
        for z in(-.55,.55):tb(m,[(s*1.45,.3,z*1.6),(s*.42,17.6,z*.4)],.035,0x4a3a2c,5,1)
        for k in range(20):v=.13+.042*k;z0=lerp(.88,.22,v);x=s*lerp(1.45,.42,v);yy=lerp(.3,17.6,v);tb(m,[(x,yy,-z0),(x,yy,z0)],.024,0x4a3a2c,4,1)
    m.lathe([(.40,17.8),(.95,18.2),(1.42,18.9),(1.50,19.5),(1.42,19.52),(1.34,18.95),(.3,18.4)],14,wd(0x4a3426),angle=30,caps=False);m.lathe([(1.46,18.94),(1.52,19.0),(1.52,19.12),(1.46,19.16)],14,irn(),caps=False,angle=30);None
    lantern(m,(0,20.0,0),.72,0xffb84a,0xfff6c8);finial(m,(0,21.5,0),.7);rn=random.Random(2)
    for s in(-1,1):                                               # a string of signals
        A,B=V3(s*.5,18.2,.4),V3(s*1.9,3.4,2.2)
        for k in range(9):p=A.lerp(B,(k+.5)/9);c=(BLU,0xf4e6c8,RED,GOLD,JADE)[(k+(s>0)*2)%5];hang(m,(p.x+.02,p.y,p.z),.62,.62,c,k,0,n=2)
        tb(m,[A,B],.020,CRM,4,1)
    return m
def face(m,M,w,h,c,eye=0xfff4dc,teeth=1,brow=GOLD):               # a carved face on a flat side: stern, not funny
    P=ST(c);bx_=lambda s,p,col,R=None,b=.05:m.box(s,ST(col) if col not in(GOLD,) else brs(),bevel=b,segs=1,M=M@TR(*p)@(R or I4))
    for s in(-1,1):
        bx_((w*.40,h*.10,.44),(s*w*.23,h*.24,.10),brow,RZ(s*.20));bx_((w*.30,h*.15,.10),(s*w*.23,h*.10,.02),0x2a2430,RZ(s*.10),.03);plate(m,[(-w*.11,0),(0,h*.052),(w*.11,0),(0,-h*.052)],0,.05,flat3(eye),M=M@TR(s*w*.23,h*.10,.06)@RZ(s*.10),bevel=.01);ro(m,[(w*.036,0),(w*.03,.03),(0,.035)],(0,0,0),0x1a1620,8,flat3(0x1a1620),M@TR(s*w*.23,h*.10,.10)@RX(math.pi/2))
        bx_((w*.16,h*.09,.14),(s*w*.34,-h*.12,.04),hx(c,1.25),RZ(-s*.35),.03)
    m.loft([[M@V3(x*k,y,z) for x,z in((-w*.07,0),(0,zz),(w*.07,0))] for y,k,zz in((h*.18,.7,.16),(-h*.04,1.2,.40),(-h*.09,1.5,.30))],P,angle=30);bx_((w*.62,h*.11,.10),(0,-h*.26,.02),0x2a2430,None,.03)
    if teeth:[ro(m,[(0,-h*.15),(w*.030,-h*.05),(w*.042,0),(0,.01)],(0,0,0),0xf4e8cc,7,None,M@TR(s*w*.24,-h*.19,.12)) for s in(-1,1)]
    bx_((w*.72,h*.05,.20),(0,-h*.165,.06),hx(c,1.2),None,.03);bx_((w*.60,h*.05,.20),(0,-h*.335,.06),hx(c,1.2),None,.03)
def c_isles():
    m=M_('c_isles');shaft(m,5.2,0x7a4630,JADE,1);
    for i,(c,b) in enumerate(((0xb8602f,JADE),(0x2a8a7c,GOLD),(0xb8602f,JADE))):
        y=5.0+3.42*i;m.loft([ng(6,2.02,y),ng(6,2.34,y+.25),ng(6,2.42,y+2.2),ng(6,2.62,y+3.0),ng(6,2.62,y+3.30),ng(6,2.3,y+3.40)],wd(c,.60,1.16,.14,2),angle=20,bevel=.04,segs=1)
        for yy,r in((y+.12,2.20),(y+3.15,2.68)):m.loft([ng(6,r,yy-.10),ng(6,r+.07,yy-.05),ng(6,r+.07,yy+.05),ng(6,r,yy+.10)],irn(b,1.0) if b==GOLD else wd(b),caps=False,angle=20)
        for k in range(3):face(m,RY(TAU*k/3)@TR(0,y+1.72,2.10),2.25,3.1,c,brow=b if b==GOLD else 0x2a8a7c)
        for k in range(3):
            M=RY(TAU*(k+.5)/3);
            if i==1:                                              # the middle one is a bird: wings folded along its other sides
                for q in range(4):m.box((1.7-.28*q,.34,.10),wd((0xb8602f,GOLD,0xf4e6c8,RED)[q]),bevel=.03,segs=1,M=M@TR(0,y+2.5-.42*q,2.14)@RZ(.0))
            else:[plate(m,[(-.5,-.28),(0,.28),(.5,-.28)],0,.08,wd(0xf4e6c8 if q%2 else 0x2a8a7c),M=M@TR(0,y+.75+.62*q,2.10),bevel=.02) for q in range(4)]
    for r,(q0,yy) in enumerate(((3.9,15.2),(3.2,15.95),(2.4,16.7),(1.5,17.45))):
        k=36;R0=[];R1=[]
        for i in range(k):a=TAU*i/k;j=-.18*(i%2)-.06*math.sin(i*2.3+r);R0.append(V3(q0*math.sin(a),yy+j,q0*math.cos(a)));R1.append(V3((q0-1.15 if r<3 else .1)*math.sin(a),yy+1.02,(q0-1.15 if r<3 else .1)*math.cos(a)))
        m.loft([[p*1+V3(0,.10,0)-V3(p.x*.05,0,p.z*.05) for p in R0],R0,R1],lambda co,n,t:lerp(C(0x8a6a2a),C(0xe8c870),sstep(-.5,.9,n.y))*(1.06 if t%2 else .90),caps=False,angle=34)
    finial(m,(0,18.3,0),1.1)
    for s in(-1,1):tb(m,[(s*2.4,14.4,.6),(s*3.4,15.0,.8),(s*4.0,16.1,.8)],lambda u:.24-.20*u,0xf4ead2,8,4,lambda co,n,t:C(0xf4ead2)*lerp(.62,1.06,sstep(-.7,.9,n.y+n.z*.3)))
    return m
def c_plains():
    m=M_('c_plains');m.lathe([(1.58,-1.4),(1.58,.20),(1.40,.34),(.98,.40)],8,ST(0x9a8a70),angle=20,caps=False);m.tube([V3(0,y,0) for y in(.2,3,9,18.4)],lambda u:.72-.46*u,12,wd(0x8a4a30),angle=60)
    for k in range(3):m.tube([V3((.78-.03*q)*math.sin(q*.55+k*2.09),.6+q*.115,(.78-.03*q*.6)*math.cos(q*.55+k*2.09)) for q in range(28)],.055,5,(brs(),wd(BLU),wd(0xf4e6c8))[k],angle=60)
    R=5.45;K=48;Z=lambda co,n,t:lerp(C(0xa85a24),C(0xf09a48),sstep(-.5,.95,n.y))*(1.0 if int((math.atan2(co.x,co.z)/TAU+1)*24)%2 else 1.16)
    m.lathe([(R,4.35),(R*.86,4.75),(R*.60,5.55),(R*.34,6.55),(R*.16,7.7),(.62,8.3)],K,Z,deform=lambda v,a:V3(v.x*(1-.012*(round(a/TAU*K)%2)),v.y-.10*(1-abs(((a/TAU*12)%1)*2-1))*(v.y<4.5)*0,v.z*(1-.012*(round(a/TAU*K)%2))),caps=False,angle=40);m.lathe([(R*.86,4.68),(R*.99,4.30)],K,lambda co,n,t:C(0x7a4020),caps=False)
    for i in range(24):                                           # the hem, scalloped and fringed
        a0,a1=TAU*i/24,TAU*(i+1)/24;cl=(0xf4e6c8,JADE,0xf4e6c8,RED)[i%4];L=[[V3(R*math.sin(lerp(a0,a1,k/6)),4.36,R*math.cos(lerp(a0,a1,k/6))) for k in range(7)],[V3((R+.05)*math.sin(lerp(a0,a1,k/6)),4.36-.62*math.sin(math.pi*(k/6))**.6-.02,(R+.05)*math.cos(lerp(a0,a1,k/6))) for k in range(7)]];m.loft(L,lambda co,n,t,cl=cl:C(cl)*lerp(.72,1.08,sstep(-.6,.8,n.y+n.z*.3)),closed=False,caps=False,angle=60);m.loft([r[::-1] for r in L],lambda co,n,t,cl=cl:C(cl)*.72,closed=False,caps=False,angle=60);am=(a0+a1)/2;ball(m,.09,brs(),M=TR((R+.05)*math.sin(am),3.70,(R+.05)*math.cos(am)),seg=7,rows=5)
    for i in range(12):a=TAU*i/12;m.tube([V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((R*1.0,4.40),(R*.86,4.80),(R*.60,5.60),(R*.34,6.60),(R*.16,7.75))],.045,5,wd(0xf4e6c8),angle=60);tb(m,[(.62*math.sin(a),3.0,.62*math.cos(a)),(R*.55*math.sin(a),4.75,R*.55*math.cos(a)),(R*.96*math.sin(a),4.42,R*.96*math.cos(a))],.06,DK,6,3)
    m.lathe([(.60,8.2),(.95,8.3),(.98,8.5),(.55,8.75)],14,brs(),caps=False,angle=40)
    for i,(y,w,c) in enumerate(((16.2,3.4,BLU),(13.4,4.6,RED),(10.6,5.6,JADE))):
        tb(m,[(-w,y,0),(0,y+.14,0),(w,y,0)],lambda u:.14-.05*abs(u-.5)*2,DK,8,3);[ball(m,.17,brs(),M=TR(s*w,y,0),seg=9,rows=6) for s in(-1,1)]
        for s in(-1,1):
            for k in range(3):x=s*(w-.62-k*1.06);
            for k in range(3):hang(m,(s*(w-.62-k*1.06),y-.12,0),.86,1.75+.35*k,0xf4e6c8 if k==1 else c,k+i*2);[None]
        for s in(-1,1):m.tube([V3(s*w,y,0),V3(s*.3,y+1.6,0)],.022,4,wd(CRM),angle=60)
    ro(m,[(.30,0),(.62,.12),(.70,.40),(.62,.68),(.30,.80),(0,.82)],(0,18.3,0),GOLD,16,irn(GOLD,1.2));finial(m,(0,19.05,0),.8)
    for i in range(3):a=TAU*i/3;tb(m,[(.5*math.sin(a),18.1,.5*math.cos(a)),(.62*math.sin(a),17.2,.62*math.cos(a)),(.55*math.sin(a),16.5,.55*math.cos(a))],lambda u:.10+.10*math.sin(math.pi*u),0x2a2226,7,4)
    return m
def c_sands():
    m=M_('c_sands');SD=0xe8c088;shaft(m,6,SD,BLU);corbel(m,4.7,6.3,1.12,4.05,SD);PV=lambda co,n,t:C(0xf4dcae)*lerp(.66,1.06,sstep(-.6,.85,n.y*.6+n.z*.3+.2))
    m.loft([ng(8,4.2,6.3),ng(8,4.2,6.52),ng(8,0.2,6.54)],ST(0xf0d8a8),angle=20,caps=False);rail(m,6.5,3.98,.75,8,0xf0d8a8,4,BLU);n=8
    for i in range(n):                                            # an arcade of eight horseshoe arches
        a=TAU*(i+.5)/n;x,z=3.25*math.sin(a),3.25*math.cos(a);ro(m,[(.27,0),(.29,.10),(.19,.20),(.16,2.0),(.22,2.12),(.30,2.24)],(x,6.52,z),0,12,ST(0xfff2d8),caps=False)
        b=TAU*(i+1)/n;M=RY(b)@TR(0,6.52,3.25*math.cos(math.pi/n));hw=3.25*math.sin(math.pi/n);A=[V3(.93*math.sin(q),2.32+.93*math.cos(q),0) for q in [lerp(-2.0,2.0,k/14) for k in range(15)]];O=[V3(-hw,2.0,0),V3(-hw,2.6,0),V3(-hw,3.2,0),V3(-hw,3.55,0),V3(-hw*.6,3.55,0),V3(-hw*.4,3.55,0),V3(-hw*.2,3.55,0),V3(0,3.55,0),V3(hw*.2,3.55,0),V3(hw*.4,3.55,0),V3(hw*.6,3.55,0),V3(hw,3.55,0),V3(hw,3.2,0),V3(hw,2.6,0),V3(hw,2.0,0)]
        for z0,rev in((.16,0),(-.16,1)):m.loft([[M@(p+V3(0,0,z0)) for p in (A if rev else O)],[M@(p+V3(0,0,z0)) for p in (O if rev else A)]],PV,closed=False,caps=False,angle=20)
        m.loft([[M@(p+V3(0,0,-.16)) for p in A],[M@(p+V3(0,0,.16)) for p in A]],ST(BLU),closed=False,caps=False,angle=40);m.tube([M@(p+V3(0,0,.17)) for p in A],.055,6,brs(),angle=60)
    m.loft([ng(8,3.75,10.05),ng(8,3.95,10.15),ng(8,3.95,10.42),ng(8,3.6,10.5)],ST(BLU),angle=20);[plate(m,[(-.15,0),(0,.16),(.15,0),(0,-.16)],0,.03,brs() if (k+i)%2 else flat3(0xfff2d8),M=RY(TAU*i/8)@TR(-1.2+.40*k,10.28,3.95*math.cos(math.pi/8)),bevel=.005) for i in range(8) for k in range(7)]
    m.lathe([(3.30,10.45),(3.40,10.7),(3.30,11.15),(3.36,11.3)],36,PV,caps=False);k=48;m.lathe([(3.36,11.25),(3.62,11.7),(3.66,12.4),(3.35,13.3),(2.65,14.2),(1.65,14.95),(.65,15.5),(.22,15.9)],k,lambda co,n,t:lerp(C(0xa86a18),C(0xffd868),sstep(-.6,.9,n.y*.7+n.z*.4))*(1.0 if int((math.atan2(co.x,co.z)/TAU+1)*24)%2 else 1.10),deform=lambda v,a:V3(v.x*(1+.028*abs(math.sin(a*12))),v.y,v.z*(1+.028*abs(math.sin(a*12)))),caps=False,angle=60)
    for i in range(12):a=TAU*(i+.5)/12;M=RY(a)@TR(0,10.9,3.32);win_(m,(plate(m,[(-.17,-.22),(.17,-.22),(.17,.10),(0,.27),(-.17,.10)],0,.02,lambda co,n,t:C(0xffd890),M=M,bevel=0,ao=0),m.parts[-1][0])[1])
    lantern(m,(0,7.3,0),1.05,0xffa83a,0xfff2b8,0xb8863a,8);tb(m,[(0,9.4,0),(0,10.4,0)],.05,GOLD,6,1,brs());finial(m,(0,15.8,0),1.3);m.tube([V3(.85*math.sin(a),18.1+.85*math.cos(a),0) for a in [lerp(-2.6,2.6,i/24) for i in range(25)]],lambda u:.04+.15*math.sin(math.pi*u),8,irn(GOLD,1.2),angle=60);return m
def c_canyon():
    m=M_('c_canyon');A=lambda c:(lambda co,n,t:C(c)*lerp(.60,1.10,sstep(-.6,.85,n.y*.6+n.z*.35+.2))*(1+.12*noise(co,1.4)));shaft(m,6.2,0xc07048,0xf0dcb4);m.loft([ng(6,1.15,4.9),ng(6,2.2,6.0),ng(6,3.9,7.2),ng(6,4.35,7.8),ng(6,4.35,8.15)],A(0xb86a40),angle=20,bevel=.10,segs=2)
    for i,(x,z,w,d,h) in enumerate(((0,-.3,2.9,3.3,10.0),(-2.5,.2,2.5,3.0,6.0),(2.5,0,2.5,3.2,7.0))):
        y0=7.9;m.loft([[V3(x+sx*w/2*k,y0+y,z+sz*d/2*k) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((0,1.04),(h*.5,1.0),(h,.95))],A((0xe09a64,0xd08850,0xd89058)[i]),angle=25,bevel=.13,segs=2);m.loft([[V3(x+sx*(w/2+.10),y0+h+y,z+sz*(d/2+.10)) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y in(-.28,.10)],A(0xf0c896),angle=25,bevel=.07,segs=1)
        for q in range(int(h//2.3)):
            yy=y0+1.35+2.3*q;u=(yy-y0)/h;kk=lerp(1.04,1.0,u*2) if u<.5 else lerp(1.0,.95,u*2-1)
            for s in(-1,1):win(m,(TR(x,yy,z+d/2*kk+.02) if s>0 else RY(math.pi)@TR(-x,yy,-z+d/2*kk+.02)),.56,.86,0x6a4428,1)
            for s in(-1,1):win(m,RY(s*math.pi/2)@TR(-s*z,yy,abs(s*x+w/2*kk)+.02),.50,.80,0x6a4428,1) if (s>0 and i!=1) or (s<0 and i!=2) else None
        for q in range(4):
            for s in(-1,1):tb(m,[(x-w*.36+w*.24*q,y0+h-.62,z+s*d*.36),(x-w*.36+w*.24*q,y0+h-.64,z+s*(d/2+.42))],.075,0x6a4428,7,1)
    def ladder(x,z,y0,y1,dz):
        for s in(-1,1):tb(m,[(x+s*.22,y0,z+dz),(x+s*.20,y1+.7,z)],.045,0x8a6038,6,1)
        for i in range(int((y1-y0)/.38)):t=(i+.5)*.38/(y1-y0+.7);tb(m,[(x-.24,lerp(y0,y1+.7,t),z+dz*(1-t)),(x+.24,lerp(y0,y1+.7,t),z+dz*(1-t))],.030,LTW,6,1)
    ladder(-1.55,1.75,8.15,13.9,.7);ladder(1.7,1.72,8.15,14.9,.7)
    for x,y in((-3.4,12.6),(3.5,13.2),(-1.2,16.4)):
        for k in range(7):[tb(m,[(x+.02*a,y-.17*k,1.88 if abs(x)>2 else 1.45),(x+.07*a,y-.13-.17*k,1.95 if abs(x)>2 else 1.52)],lambda u:.030*(1-.7*u),0xc83a26,5,1) for a in(-1,1)]
    for x,z,c in((-1.0,1.95,0),(3.1,1.85,1)):urn(m,(x,8.15,z),1.0,(0xb8683a,0x2f7a6a)[c],0xf0dcb4)
    tb(m,[(0,17.8,-.3),(0,21.6,-.3)],.09,DK,8,1);ball(m,.17,brs(),M=TR(0,21.7,-.3),seg=9,rows=6);R=[[V3(.06+3.4*u,21.45-.95*v-.35*u*(1-2*v)*0,-.3+.32*math.sin(u*5)*u) for v in(0,.33,.66,1)] for u in [k/8 for k in range(9)]];R=[[V3(p.x,lerp(p.y,20.95,.45*max(0,(i/8-.1))),p.z) for p in r] for i,r in enumerate(R)];cloth(m,R,JADE);return m
def feather(m,P0,ang,L,w,c0,c1,tip,z=0,lean=.12):       # a great plume, standing out from a headdress
    M=TR(*P0)@RZ(-ang)@RX(-lean);R=[]
    for i in range(9):u=i/8;q=w*(math.sin(math.pi*min(1,.18+u*.78))**.7)*(1-.0*u);R.append([M@V3(x*q,L*u,z+.30*u*u-.10*abs(x)) for x in(-1,-.5,0,.5,1)])
    f=lambda co:lerp(C(c0),C(c1),sstep(.05,.75,(co-V3(*P0)).length/L)) if (co-V3(*P0)).length/L<.80 else C(tip)
    cloth(m,R,f);m.tube([M@V3(0,L*u,.03+z+.30*u*u) for u in [k/6 for k in range(7)]],lambda u:.06*(1-.7*u),6,wd(GOLD),angle=60)
def c_jungle():
    m=M_('c_jungle');S=0x5f8a76;shaft(m,6,S,GOLD);corbel(m,4.5,6.3,1.12,3.5,S,6);P=ST(0x6f9a84,.56,1.12,.2,1.4)
    m.loft([[V3(x*k,y,z*k2) for x,z in((-3.0,-1.7),(-2.0,-2.1),(2.0,-2.1),(3.0,-1.7),(3.0,1.5),(2.0,2.05),(-2.0,2.05),(-3.0,1.5))] for y,k,k2 in((6.3,.80,.92),(7.2,.96,1.0),(9.4,1.0,1.0),(11.2,.97,.96))],P,angle=22,bevel=.12,segs=2)
    for f in(0,1):
        M=RY(math.pi*f)
        for s in(-1,1):
            m.box((1.95,.55,.70),ST(0x86b098),bevel=.12,segs=2,M=M@TR(s*1.32,10.55,2.05)@RZ(s*.16));m.box((1.55,.78,.12),ST(0x24302e),bevel=.05,segs=1,M=M@TR(s*1.30,9.80,2.05)@RZ(s*.08));glo(m,ro(m,[(.40,-.02),(.36,.10),(0,.16)],(0,0,0),0,8,lambda co,n,t:lerp(C(0xe8a01a),C(0xfff0a0),sstep(-.2,1,abs(n.z))),M@TR(s*1.30,9.80,2.09)@Matrix.Diagonal((1.35,.72,1,1))@RX(math.pi/2),angle=20));ro(m,[(.12,0),(0,.03)],(0,0,0),0x1a1410,8,flat3(0x1a1410),M@TR(s*1.30,9.80,2.25)@RX(math.pi/2))
            m.box((.95,.62,.32),ST(0x86b098),bevel=.10,segs=2,M=M@TR(s*2.02,8.85,1.95)@RZ(-s*.3));ro(m,[(0,-1.35),(.16,-.7),(.27,0),(0,.06)],(0,0,0),0xf4ead0,9,lambda co,n,t:C(0xf4ead0)*lerp(.66,1.05,sstep(-.6,.9,n.y+n.z*.4)),M@TR(s*1.12,8.05,2.34))
        m.loft([[M@V3(x*k,y,2.0+z) for x,z in((-.42,0),(-.30,zz),(.30,zz),(.42,0))] for y,k,zz in((10.3,.6,.35),(9.3,1.0,.75),(8.75,1.5,.95),(8.62,1.4,.5))],ST(0x86b098),angle=24,bevel=.06,segs=1);m.box((3.7,.95,.20),ST(0x1e2826),bevel=.06,segs=1,M=M@TR(0,7.75,2.02));m.box((4.1,.34,.62),ST(0x86b098),bevel=.10,segs=2,M=M@TR(0,8.32,2.10));m.box((3.7,.34,.62),ST(0x86b098),bevel=.10,segs=2,M=M@TR(0,7.14,2.02));[m.box((.36,.46,.2),wd(0xf4ead0),bevel=.04,segs=1,M=M@TR(-.66+.44*k,7.92,2.12)) for k in range(4)]
    for s in(-1,1):m.tube([V3(s*3.32,8.7+1.0*math.cos(a),1.0*math.sin(a)) for a in [TAU*i/24 for i in range(25)]],.22,8,irn(GOLD,1.2),angle=60);m.box((.5,1.7,1.5),ST(0x86b098),bevel=.12,segs=2,M=TR(s*3.05,9.4,0));ball(m,.30,wd(RED),M=TR(s*3.32,7.62,0),seg=9,rows=6)
    m.box((7.3,.75,4.9),irn(GOLD,1.0),bevel=.08,segs=2,M=TR(0,11.5,0))
    for f in(0,1):
        for i in range(9):plate(m,[(-.30,0),(0,-.24),(.30,0),(0,.24)],0,.08,wd((RED,0x1f6a8a,0xf4e6c8)[i%3]),M=RY(math.pi*f)@TR(-3.0+.75*i,11.5,2.46),bevel=.02)
    for i in range(9):k=i-4;feather(m,(k*.62,11.75,-.1+.12*(i%2)),k*.20,6.3-.42*abs(k),.56,(0x135a4c,0x1f8a5a)[i%2],(0x2fb888,0x7ad85a)[i%2],(RED,GOLD)[i%2],lean=.02);
    for i in range(8):k=i-3.5;feather(m,(k*.66,11.75,.55),k*.22,3.3-.18*abs(k),.36,0xa82a2a,0xf08a3a,0xffe08a,lean=-.10)
    rn=random.Random(3)
    for s,x,z in((1,2.6,1.7),(-1,-2.7,1.5),(1,1.0,-2.2),(-1,-1.2,-2.2)):
        Q=[V3(x+.18*math.sin(k*1.3),6.3-.42*k,z+.12*math.cos(k)) for k in range(8)];m.tube(Q,.045,5,wd(0x3a6a2c),angle=60);[lf(m,tuple(p),(math.sin(k*2+q),-.4,math.cos(k*2+q)),(0,1,0),.40,.13,0x2f6a2c,0x9ad85a) for k,p in enumerate(Q) for q in(0,2.4)]
    return m
def c_river():
    m=M_('c_river');shaft(m,5.6,0xb8352c,GOLD,1);y=5.0;RD=0xb8352c
    for i in range(3):
        r=3.35-.62*i;corbel(m,y-.4,y+.62,1.15 if i==0 else r*.62,r,0x8a2a22,8,1);y+=.72;m.loft([ng(8,r+.12,y),ng(8,r+.12,y+.12),ng(8,.3,y+.13)],wd(0xc89a5a),angle=20,caps=False);rail(m,y+.10,r,.62,8,RD,3)
        core_r=r*.62;m.loft([ng(8,core_r,y+.1),ng(8,core_r,y+2.35)],lambda co,n,t:C(0xf6f0e0)*lerp(.72,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+.2)),angle=20,caps=False);posts(m,y+.12,core_r+.02,2.2,RD,8,0,.12)
        for k in range(8):
            M=RY(TAU*k/8)@TR(0,y+1.2,core_r*math.cos(math.pi/8)+.02);w=core_r*.50;plate(m,[(-w,-.72),(w,-.72),(w,.72),(-w,.72)],0,.02,flat3(0xffe8b4),M=M,bevel=0,ao=0);win_(m,m.parts[-1][0]);[m.box((.05,1.44,.05),wd(RD),bevel=0,M=M@TR(-w+w*2*j/4,0,.03)) for j in range(5)];[m.box((w*2,.05,.05),wd(RD),bevel=0,M=M@TR(0,-.72+.36*j,.03)) for j in range(5)]
        posts(m,y+.12,r-.05,2.30,RD,8,1,.10);yr=y+2.35;m.loft([ng(8,r+.15,yr-.10),ng(8,r+.15,yr+.10)],irn(GOLD,1.0),angle=20);roof8(m,yr+.08,r+1.55,1.55,(0x1f7a68,0x1f7a68,0x1f7a68)[i],8,5,.62,0,GOLD,6,1.5)
        for k in range(8):a=TAU*(k+.5)/8;p=V3((r+1.42)*math.sin(a),yr+.44,(r+1.42)*math.cos(a));tb(m,[p,p-V3(0,.32,0)],.018,GOLD,4,1,brs());lantern(m,(p.x,p.y-.95,p.z),.36,0xff5a2a,0xffd070,GOLD,6);tb(m,[p-V3(0,.98,0),p-V3(0,1.32,0)],.03,RED,5,1)
        y=yr+1.30
    ro(m,[(.62,0),(.70,.10),(.44,.24),(.30,.5),(.42,.62),(.42,.78),(.22,.9)],(0,y-.1,0),GOLD,14,irn(GOLD,1.2));[m.lathe([(.36-.045*k,y+.95+.34*k),(.44-.045*k,y+1.02+.34*k),(.36-.045*k,y+1.10+.34*k)],14,irn(GOLD,1.2),caps=False,angle=40) for k in range(6)];tb(m,[(0,y+.6,0),(0,y+3.4,0)],.09,GOLD,8,1,brs());ball(m,.22,irn(GOLD,1.3),M=TR(0,y+3.5,0),seg=10,rows=7);return m
def c_fen():
    m=M_('c_fen');shaft(m,8,0x5a4434,0x4a8a62,1,8,1.18,.86);W_=wd(0x4a3828)
    for k in range(5):
        a=TAU*k/5+.3;D=V3(math.sin(a),0,math.cos(a));m.tube(spline([V3(0,7.0,0)+D*.7,D*2.2+V3(0,9.0,0),D*3.6+V3(0,9.75,0),D*4.35+V3(0,9.35,0)],5),lambda u:.24-.13*u,8,W_,angle=60);m.tube(spline([D*.8+V3(0,8.6,0),D*1.6+V3(0,8.9,0),D*2.4+V3(0,9.1,0)],3),.09,6,W_,angle=60);p=D*4.32+V3(0,9.35,0);[ro(m,[(.07,-.09),(.10,0),(.07,.09)],tuple(p-V3(0,.18+.24*j,0)),IR,6,irn(),caps=False) for j in range(5)];lantern(m,(p.x,p.y-3.15,p.z),.96+.10*(k%2),0xff9a2a,0xffeca0,0x2f3a34,8)
        for j in range(4):q=D*(1.6+.7*j)+V3(0,9.05+.18*j,0);[lf(m,tuple(q),(math.sin(a+1.6+t),-.8,math.cos(a+1.6+t)),(0,1,0),.62,.05,0x6a7a3a,0xb0b868) for t in(0,.5,3.1)]
    lantern(m,(0,8.6,0),2.30,0xff9a2a,0xfff0b0,0x2f3a34,10)
    for r,(q0,yy) in enumerate(((3.35,13.0),(2.7,13.75),(2.0,14.5),(1.25,15.25))):
        k=36;R0=[];R1=[]
        for i in range(k):a=TAU*i/k;j=-.20*(i%2)-.08*math.sin(i*2.3+r);R0.append(V3(q0*math.sin(a),yy+j,q0*math.cos(a)));R1.append(V3((q0-1.0 if r<3 else .1)*math.sin(a),yy+1.02,(q0-1.0 if r<3 else .1)*math.cos(a)))
        m.loft([[p+V3(0,.10,0)-V3(p.x*.05,0,p.z*.05) for p in R0],R0,R1],lambda co,n,t:lerp(C(0x4a5228),C(0xa8a85a),sstep(-.5,.9,n.y))*(1.06 if t%2 else .90),caps=False,angle=34)
    for x,z,s in((1.6,1.6,.7),(-1.9,.8,.6),(.4,-2.2,.65)):m.lathe([(0,-.03),(1,-.02),(.8,.12),(0,.18)],10,lambda co,n,t:C(0x5a7a3a)*lerp(.7,1.2,sstep(-.2,1,n.y)),M=TR(x,14.0,z)@V3(0,1,0).rotation_difference(V3(x,2.4,z).normalized()).to_matrix().to_4x4()@Matrix.Scale(s,4),angle=60)
    finial(m,(0,16.15,0),.8,0x6a8a5a)
    for i in range(10):a=i*2.4;h=.5+.14*(i%4);tb(m,[(1.36*math.sin(a),.2,1.36*math.cos(a)),(1.44*math.sin(a),.3+h,1.44*math.cos(a))],.02,0x7a8a4a,5,1);[lf(m,(1.40*math.sin(a),.25,1.40*math.cos(a)),(math.sin(a+t),2.2,math.cos(a+t)),(1,0,0),.8,.04,0x4a6a2c,0xb0c070) for t in(-.8,.8)]
    return m
def c_peaks():
    m=M_('c_peaks');shaft(m,7.6,0x9a9aa4,RED);corbel(m,6.3,8.0,1.12,4.3,0x9a9aa4);m.loft([ng(8,4.45,8.0),ng(8,4.45,8.2),ng(8,.2,8.22)],ST(0xb8b4aa),angle=20,caps=False);rail(m,8.2,4.2,.8,8,0x9a2f2a,4);posts(m,8.2,3.3,4.5,0x9a2f2a,8,1,.17);bigbell(m,(0,9.0,0),1.95);bx(m,(6.4,.40,.46),(0,12.25,0),0x5a3a26,bev=.04);[tb(m,[(0,12.2,z),(0,11.75,z*.5)],.09,IR,6,1,irn()) for z in(-.3,.3)]
    PL=lambda co,n,t:C(0xf4ecd8)*lerp(.70,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+.2));roof8(m,12.7,4.9,1.9,0xa8322a,8,5,.45,0,GOLD);m.loft([ng(8,2.1,14.1),ng(8,2.0,17.4)],PL,angle=20,caps=False)
    for k in range(8):M=RY(TAU*k/8)@TR(0,16.2,2.05*math.cos(math.pi/8)+.0);win(m,M,.62,1.05,0x7a3a2a,1,None,1,1)
    m.loft([ng(8,2.18,17.2),ng(8,2.28,17.3),ng(8,2.28,17.5),ng(8,2.1,17.55)],irn(GOLD,1.0),caps=False,angle=20);roof8(m,17.5,3.25,2.7,0xa8322a,8,6,.40,1,GOLD)
    for s in(-1,1):                                               # two turrets at the shoulders
        X=s*4.05;P=lambda q:[p+V3(X,0,0) for p in q];m.loft([P(ng(8,.5,7.0)),P(ng(8,1.15,8.1)),P(ng(8,1.10,16.2))],PL,angle=20);[m.loft([P(ng(8,1.14,yy)),P(ng(8,1.24,yy+.08)),P(ng(8,1.24,yy+.24)),P(ng(8,1.14,yy+.30))],ST(0xa8322a),caps=False,angle=20) for yy in(8.0,11.9,15.9)]
        for yy in(10.1,14.0):[win(m,TR(X,0,0)@RY(q)@TR(0,yy,1.12*math.cos(math.pi/8)),.40,.80,0x7a3a2a,1,None,1,1) for q in(0,math.pi,s*math.pi/2)]
        k=8
        for r_ in range(4):
            t0,t1=r_/4,(r_+1)/4+.04;f=lambda t:1.75*(1-t*.96);m.loft([P(ng(8,f(t0),16.1+2.9*t0)),P(ng(8,f(t0),16.2+2.9*t0)),P(ng(8,f(min(1,t1)),16.14+2.9*min(1,t1)))],lambda co,n,t:C(0xc8923a)*lerp(.6,1.15,sstep(-.6,.9,n.y))*(1.08 if t%2 else .92),caps=False,angle=28)
        finial(m,(X,19.0,0),.8)
    for s in(-1,1):                                               # prayer flags strung down from the roof
        A=V3(s*3.0,17.7,1.2);B=V3(s*1.6,5.2,3.6);Q=[A.lerp(B,u)+V3(0,-1.1*math.sin(math.pi*u),0) for u in [i/16 for i in range(17)]];m.tube(Q,.020,4,wd(CRM),angle=60);[hang(m,(p.x,p.y,p.z),.52,.60,(0x2f62b0,0xf6f4ea,0xc8322a,0x3a8a42,0xe8b428)[i%5],i,0,n=2) for i,p in enumerate(Q[1:-1])]
    return m
def c_fire():
    m=M_('c_fire');BS=ST(0x3a3a46,.5,1.3,.2,1.8);shaft(m,6,0x34343e,0x8a4a2a);n=8
    for i in range(n):a=TAU*i/n;Q=[V3((1.31-.045*y)*math.sin(a+.10*math.sin(y*2.1+i)),y,(1.31-.045*y)*math.cos(a+.10*math.sin(y*2.1+i))) for y in [.7+.5*k for k in range(11)]];glo(m,(m.tube(Q,lambda u:.075*(.5+.5*math.sin(u*9+i)**2),5,lambda co,nn,t:lerp(C(0xffc850),C(0xf0480a),sstep(.6,6,co.y)),angle=60,ao=0),m.parts[-1][0])[1])
    m.lathe([(1.05,5.0),(1.7,5.5),(3.6,6.6),(4.9,7.9),(5.35,8.9),(5.45,9.1),(5.45,9.5),(5.1,9.55),(4.6,8.9),(0,8.5)],24,BS,angle=24);m.lathe([(5.42,8.98),(5.62,9.06),(5.62,9.48),(5.42,9.56)],24,irn(BRZ,1.1),caps=False,angle=30);[nail(m,tuple(RY(TAU*i/24)@V3(0,9.27,5.62)),RY(TAU*i/24),.09,GOLD) for i in range(24)]
    for i in range(n):
        a=TAU*(i+.5)/n;D=V3(math.sin(a),0,math.cos(a));m.tube(spline([D*1.15+V3(0,4.9,0),D*2.9+V3(0,5.6,0),D*5.0+V3(0,7.4,0),D*5.85+V3(0,9.4,0),D*5.45+V3(0,11.2,0),D*4.75+V3(0,12.1,0)],5),lambda u:.30*(1-.75*u)+.04,8,irn(BRZ,1.0),angle=60);b=TAU*i/n;D2=V3(math.sin(b),0,math.cos(b));glo(m,(m.tube([D2*q+V3(0,y,0) for q,y in((1.75,5.42),(3.65,6.52),(4.95,7.80),(5.38,8.86))],.09,5,lambda co,nn,t:lerp(C(0xf0480a),C(0xffd060),sstep(5,9,co.y)),angle=60,ao=0),m.parts[-1][0])[1])
    glo(m,m.lathe([(0,9.25),(3.0,9.2),(4.9,9.1)],24,lambda co,nn,t:lerp(C(0xffd060),C(0xe83a0a),sstep(0,5,math.hypot(co.x,co.z)+1.2*noise(co,.9))),caps=False,ao=0));rn=random.Random(4);[rocky(m,(q*math.sin(a),9.05,q*math.cos(a)),(.55,.42,.5),0x2a2428,i,7,5) for i,(q,a) in enumerate([(rn.uniform(1.5,4.5),i*2.4) for i in range(14)])]
    def tongue(x,z,s,w,tw,c):glo(m,ro(m,[(0,0),(w*.72,.05*s),(w,.20*s),(w*.80,.45*s),(w*.42,.72*s),(0,s)],(x,9.15,z),0,9,lambda co,nn,t,c=c:lerp(C(c[0]),C(c[1]),sstep(9.2,9.2+s*.9,co.y)),deform=lambda v,a,s=s,tw=tw:v+V3(tw*math.sin(v.y/s*3.2),0,tw*.7*math.sin(v.y/s*4.1+1)),angle=60,ao=0))
    H=((0xff7a1a,0xe83a0a),(0xffb83a,0xff6a1a),(0xfff0a8,0xffc83a));tongue(0,0,8.4,2.25,.55,H[0]);tongue(0,.75,6.2,1.55,.42,H[1]);tongue(0,-.75,6.2,1.55,.42,H[1]);tongue(0,1.45,4.0,.90,.28,H[2]);tongue(0,-1.45,4.0,.90,.28,H[2])
    for i in range(7):a=TAU*i/7+.3;q=2.7;s=4.6+1.1*math.sin(i*2.3);tongue(q*math.sin(a),q*math.cos(a),s,.95,.30,H[0]);tongue((q+.42)*math.sin(a),(q+.42)*math.cos(a),s*.66,.58,.2,H[1])
    return m
def c_sky():
    m=M_('c_sky');m.lathe([(1.58,-1.4),(1.58,.20),(1.44,.34),(1.0,.40)],8,ST(0xb8b4c0),angle=20,caps=False);m.tube([V3(0,y,0) for y in(.2,3,9,17.4)],lambda u:.90-.58*u,14,wd(0x8a5a3a),angle=60);[m.lathe([(.93-.034*y,y-.14),(1.0-.034*y,y-.08),(1.0-.034*y,y+.08),(.93-.034*y,y+.14)],14,brs(),caps=False,angle=30) for y in(1.1,3.4,6.0,9.0,12.5,15.5)]
    def kite(X,Y,Z,s,rz,c0,c1,tail):
        M=TR(X,Y,Z)@RZ(rz)@RX(-.10)@Matrix.Scale(s,4);T,B,L,R_=V3(0,4.2,0),V3(0,-5.2,0),V3(-3.4,.2,.45),V3(3.4,.2,.45);mid=V3(0,.2,.95)
        for a,b,c in((T,L,c0),(T,R_,c1),(B,L,c1),(B,R_,c0)):
            G=[[M@(a.lerp(mid,j/5).lerp(a.lerp(b,j/5),k/5)+V3(0,0,.16*math.sin(math.pi*k/5)*math.sin(math.pi*j/5))) for k in range(6)] for j in range(6)];cloth(m,G,c)
        m.tube([M@V3(0,y,.95*(1-abs(y-.2)/5)-.04) for y in(4.35,2,.2,-2.5,-5.4)],.085,6,wd(OAK),angle=60);m.tube(spline([M@(L+V3(0,0,-.05)),M@V3(0,.2,.90),M@(R_+V3(0,0,-.05))],4),.075,6,wd(OAK),angle=60);[ball(m,.17*s,brs(),M=TR(*(M@q)),seg=8,rows=5) for q in(T+V3(0,.18,0),L,R_)]
        for f in(1,-1):ro(m,[(.62*s,0),(.55*s,.05),(0,.07)],tuple(M@V3(0,.2,.97*1 if f>0 else .84)),GOLD,16,irn(GOLD,1.2),RX(f*math.pi/2))
        Q=[M@V3(.55*math.sin(k*.9)*k/9,-5.4-.62*k,.25*math.sin(k*.7)) for k in range(tail)];m.tube(Q,.03,4,wd(CRM),angle=60)
        for k,p in enumerate(Q[1:]):[lf(m,tuple(p),(q,.15,.2),(0,0,1),.55*s+.08,.15*s+.02,(RED,GOLD)[k%2],(0xf08a7a,0xffe08a)[k%2]) for q in(-1,1)]
    kite(0,15.6,.75,1.0,0,BLU,PRL,9);kite(-4.1,10.8,.4,.62,.40,PRL,JADE,8);kite(4.1,10.8,.4,.62,-.40,RED,PRL,8)
    for s in(-1,1):m.tube(spline([V3(0,9.2,0),V3(s*2.2,9.9,.1),V3(s*4.1,10.4,.2)],4),.13,7,wd(0x8a5a3a),angle=60);m.tube(spline([V3(0,7.6,0),V3(s*1.4,8.3,0),V3(s*2.4,9.8,.1)],3),.08,6,wd(0x8a5a3a),angle=60)
    for i in range(6):a=TAU*i/6;D=V3(math.sin(a),0,math.cos(a));Q=[V3(0,8.4,0)+D*(.7+4.0*u)-V3(0,3.0*u-1.6*math.sin(math.pi*u)*-1*.6,0) for u in [k/8 for k in range(9)]];m.tube(Q,.022,4,wd(CRM),angle=60);[hang(m,tuple(p),.50,.62,(JADE,PRL,RED,GOLD,BLU)[(k+i)%5],k+i,0,n=2) for k,p in enumerate(Q[1:-1])]
    # a vane of brass at the foot of the great kite, and a ring of cloud-glass lamps
    m.lathe([(1.1,8.25),(1.35,8.3),(1.35,8.45),(1.1,8.5)],16,brs(),caps=False,angle=40);[lantern(m,(1.25*math.sin(a),7.2,1.25*math.cos(a)),.40,0x8ad0ff,0xf4fcff,GOLD,6) for a in [TAU*i/6+.5 for i in range(6)]];finial(m,(0,20.0,.7),.6);return m
def c_elder():
    m=M_('c_elder');K=lambda co,n,t:lerp(C(0x3f2a1c),C(0x9a6c44),sstep(-.7,.9,n.z*.4+n.y*.5+.2))*(1+.18*noise(co,2.2))*(1+.10*math.sin(math.atan2(co.x,co.z)*11+co.y*1.3))
    for k in range(5):a=TAU*k/5;m.tube(spline([V3(1.45*math.sin(a),-.9,1.45*math.cos(a)),V3(1.05*math.sin(a+.3),1.2,1.05*math.cos(a+.3)),V3(.62*math.sin(a+1.4),4.5,.62*math.cos(a+1.4)),V3(.66*math.sin(a+2.5),8.0,.66*math.cos(a+2.5)),V3(1.3*math.sin(a+3.1),10.6,1.3*math.cos(a+3.1))],6),lambda u:.56-.18*u,10,K,angle=60)
    m.lathe([(0,-1),(.9,-1),(.75,4),(.6,9),(.9,11),(0,11.2)],12,K,angle=60);TIP=[]
    for k in range(7):
        a=TAU*k/7+.2;D=V3(math.sin(a),0,math.cos(a));L=3.7+.5*(k%2);y=9.2+(k%3)*1.5;Q=spline([D*.6+V3(0,y-1.4,0),D*1.8+V3(0,y-.3,0),D*L+V3(0,y+.2,0)],5);m.tube(Q,lambda u:.38-.24*u,8,K,angle=60);TIP.append((D,L,y));p=D*(L-.5)+V3(0,y-.1,0);tb(m,[p,p-V3(0,1.3,0)],.022,0x3a2a1c,4,1);lantern(m,(p.x,p.y-2.55,p.z),.60,0xffa83a,0xfff2b0,0x5a3a26,6)
    for i,(D,L,y) in enumerate(TIP):p=D*L;tuft(m,p.x,y+1.4,p.z,2.45-.12*(i%2),0x2a6a34,0x9ad868,.80,i*1.7,14,9)
    for i,(x,yy,z,s) in enumerate(((0,14.6,0,3.7),(1.9,13.6,1.6,2.4),(-2.0,13.9,-.9,2.6),(.3,13.4,-2.4,2.3),(-1.0,16.6,.8,2.1),(1.2,17.0,-.4,1.9))):tuft(m,x,yy,z,s,0x2f7238,0xaee070,.80,i*2.1+5,15,9)
    for i in range(16):                                           # shelves of small lamps-of-the-wood, winding up the trunk
        a=i*.62;y=1.0+.42*i;r=1.12-.028*i;M=TR(r*math.sin(a),y,r*math.cos(a))@RY(a);glo(m,ro(m,[(.0,-.03),(.24,-.02),(.22,.05),(.12,.12),(0,.14)],(0,0,.02),0,9,lambda co,n,t:lerp(C(0x4ac8a0),C(0xf0ffe0),sstep(-.2,1,n.y)),M))
    rn=random.Random(5)
    for i in range(26):a=i*2.4;q=3.0+.9*rn.random();y=15.0+1.6*rn.random();flw(m,(q*.9*math.sin(a),y-1.4,q*.9*math.cos(a)),(0xfff0f8,0xffc0dc)[i%2],3.6,.1,i)
    return m
def gearp(m,M,r,n,th,c,spokes=6,hub=.22,holes=1):       # a gear standing in M's xy plane, teeth out, rim and spokes
    P=irn(c,1.15);pts=[];k=4*n
    for i in range(n):
        for dd,qq in((-.31,.86),(-.17,1.0),(.17,1.0),(.31,.86)):a=TAU*(i+dd)/n;pts.append((r*qq*math.sin(a),r*qq*math.cos(a)))
    I=[(r*.66*math.sin(TAU*(i-1.24)/k),r*.66*math.cos(TAU*(i-1.24)/k)) for i in range(k)];V=[V3(x,y,z) for z in(-th/2,th/2) for L in(pts,I) for x,y in L];F=[]
    for i in range(k):j=(i+1)%k;F+=[(2*k+i,2*k+j,3*k+j,3*k+i),(j,i,k+i,k+j),(i,j,2*k+j,2*k+i),(k+j,k+i,3*k+i,3*k+j)]
    m.mesh(V,F,P,M=M,angle=30)
    for z in(-1,1):m.tube([M@V3(r*.76*math.sin(a),r*.76*math.cos(a),z*th*.5) for a in [TAU*i/40 for i in range(41)]],r*.030,5,irn(hx(c,.7),1.0),angle=60)
    for i in range(spokes):a=TAU*i/spokes;m.tube([M@V3(q*r*math.sin(a+b),q*r*math.cos(a+b),0) for q,b in((.12,0),(.42,.10),(.70,0))],th*.40,7,P,angle=50)
    ro(m,[(0,-th*.95),(r*hub*.7,-th*.95),(r*hub,-th*.75),(r*hub,th*.75),(r*hub*.7,th*.95),(0,th*.95)],(0,0,0),0,16,irn(0x4a4658,1.1),M@RX(math.pi/2));[ro(m,[(r*hub*.45,0),(r*hub*.38,th*.14),(0,th*.18)],(0,0,0),0,10,brs(),M@TR(0,0,s*th*.92)@RX(s*math.pi/2)) for s in(-1,1)]
def c_dead():
    m=M_('c_dead');BK=ST(0x46404e,.52,1.25,.14,1.6);shaft(m,6,0x4a4452,0x92889f);corbel(m,3.6,6.0,1.15,3.9,0x3a3442)
    for k in range(5):
        i=k-2;h=10.6-2.1*abs(i);x=i*1.62;d=1.28-.12*abs(i);y0=5.95;m.loft([[V3(x+sx*.82*q,y0+y,sz*d*q) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,q in((0,1.0),(h*.62,.98),(h*.66,1.06),(h*.70,1.06),(h*.73,.93),(h,.90))],BK,angle=22,bevel=.05,segs=1)
        for s in(-1,1):
            for z in(-1,1):m.loft([[V3(x+s*.80+a*.13*q,y0+y,z*d*.98+b*.13*q) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for y,q in((0,1.2),(h*.98,1.0),(h*1.02,1.5),(h*1.05,1.5),(h*1.22,.05))],ST(0x645c70),angle=22)
        m.loft([[V3(x+sx*.86*q,y0+h+y,sz*d*.94*q) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,q in((-.02,1.0),(.10,1.08),(.20,1.0),(3.6-.5*abs(i),.03))],lambda co,n,t:lerp(C(0x3f3560),C(0x9a8ac0),sstep(-.4,.9,n.y+n.z*.4)),angle=20);tb(m,[(x,y0+h+3.4-.5*abs(i),0),(x,y0+h+4.4-.5*abs(i),0)],.045,IR,6,1,irn());ro(m,[(0,-.16),(.12,0),(0,.16)],(x,y0+h+4.4-.5*abs(i),0),0,4,irn(0x92889f))
        for s in(-1,1):
            for q in range(1 if abs(i)==2 else 2):
                yy=y0+h*(.40 if abs(i)==2 else (.22+.30*q));M=(RY(0) if s>0 else RY(math.pi))@TR(s*x,yy,d*.985);w=.24;H_=1.05;P=[(-w,-H_),(w,-H_),(w,H_*.55),(0,H_),(-w,H_*.55)];glo(m,(plate(m,P,0,.02,lambda co,n,t,yy=yy:lerp(C(0x2a78b8),C(0xc8f4ff),sstep(yy-1,yy+1,co.y)),M=M,bevel=0,ao=0),m.parts[-1][0])[1]);m.tube([M@V3(px*1.22,py*1.05,.03) for px,py in P+[P[0]]],.075,5,ST(0x7a7088),angle=40);m.box((.05,H_*1.7,.05),irn(),bevel=0,M=M@TR(0,-.05,.04))
    for s in(-1,1):                                               # the ring that tells the hours of the dead
        M=TR(0,12.3,0) if s>0 else TR(0,12.3,0)@RY(math.pi);m.tube([M@V3(2.75*math.sin(a),2.75*math.cos(a),1.52) for a in [TAU*i/48 for i in range(49)]],.22,8,ST(0xb0988a),angle=60);m.tube([M@V3(2.32*math.sin(a),2.32*math.cos(a),1.50) for a in [TAU*i/48 for i in range(49)]],.09,6,irn(0x8a7a6a),angle=60)
        for i in range(12):a=TAU*i/12;p=M@V3(2.75*math.sin(a),2.75*math.cos(a)-.02,1.70);skull(m,tuple(p),1.9 if i%3==0 else 1.2,RY(0 if s>0 else math.pi)) 
        for a,L,w in((.6,2.0,.13),(-1.75,1.45,.17)):m.loft([[M@(RZ(-a)@V3(x*w*q,y*L,1.62)) for x in(-1,1)]+[M@(RZ(-a)@V3(x*w*q,y*L,1.70)) for x in(1,-1)] for y,q in((-.18,.6),(.0,1.0),(.75,.7),(.82,1.6),(1.0,.05))],irn(0xd8d0c0,1.0),angle=30)
        ro(m,[(.30,0),(.26,.10),(0,.14)],(0,0,0),0,14,irn(0x92889f),M@TR(0,0,1.62)@RX(math.pi/2))
    return m
def c_machine():
    m=M_('c_machine');shaft(m,8.6,0x3a3a48,0xb8863a,0,8,1.25,1.0)
    for i in range(4):a=TAU*i/4+.4;r=1.42;m.tube(spline([V3(r*math.sin(a),.3,r*math.cos(a)),V3((r-.02)*math.sin(a),4,(r-.02)*math.cos(a)),V3((r-.22)*math.sin(a),8.2,(r-.22)*math.cos(a)),V3((r+.3)*math.sin(a),9.2,(r+.3)*math.cos(a))],4),.10,7,irn((0xa8683a,0x8a94a0)[i%2],1.2),angle=60);[ro(m,[(.15,-.10),(.18,0),(.15,.10)],((r-.03*yy)*math.sin(a),yy,(r-.03*yy)*math.cos(a)),0,9,brs(),caps=False) for yy in(1.4,3.4,5.6)]
    m.box((1.5,2.2,1.1),irn(0x3a3a48,1.1),bevel=.10,segs=2,M=TR(0,9.8,0));m.box((.60,7.4,.62),irn(0x3a3a48,1.1),bevel=.08,segs=2,M=TR(2.05,12.3,-.55)@RZ(-.72));m.box((.55,5.6,.55),irn(0x3a3a48,1.1),bevel=.08,segs=2,M=TR(-2.0,8.2,.30)@RZ(-.82))
    gearp(m,TR(0,10,.25),4.75,22,.62,0xc8863a,8,.17);gearp(m,TR(4.35,14.75,.30),2.45,12,.58,0xe0a848,6,.22);gearp(m,TR(-4.15,6.15,.62),1.95,10,.54,0xe0a848,5,.24);gearp(m,TR(-3.2,15.0,-.35),1.55,9,.44,0x8a94a0,4,.26);m.box((.4,6.2,.4),irn(0x3a3a48,1.1),bevel=.06,segs=1,M=TR(-1.7,12.6,-.45)@RZ(.60))
    for x,y,z,r,q in((0,10,.95,.74,.5),(0,10,-.42,.74,2.2)):
        s=1 if z>0 else -1;M=TR(x,y,z)@RY(0 if s>0 else math.pi);ro(m,[(r,0),(r*1.08,.05),(r*1.08,.20),(r*.92,.22),(r*.90,.12)],(0,0,0),0,20,brs(),M@RX(math.pi/2),caps=False);ro(m,[(r*.92,.10),(0,.11)],(0,0,0),0,20,flat3(0xfff4d8),M@RX(math.pi/2),ao=0);[m.box((.05,.13,.02),flat3(INK),bevel=0,M=M@RZ(TAU*k/12)@TR(0,r*.76,.125),ao=0) for k in range(12)];m.box((.07,r*.75,.03),flat3(RED),bevel=0,M=M@RZ(q)@TR(0,r*.28,.14),ao=0)
    for x,z,h in((-.45,-.55,3.0),(.35,-.62,3.8)):ro(m,[(.24,0),(.24,h),(.33,h+.05),(.33,h+.28),(.22,h+.30)],(x,10.7,z),0,12,irn(0x5a5048),caps=False);[ro(m,[(.25,-.07),(.29,0),(.25,.07)],(x,10.7+yy,z),0,12,brs(),caps=False) for yy in(.6,h*.6)]
    for k in range(3):tb(m,[(.2+.3*k,8.6,.62),(.3+.35*k,8.95+.1*k,.95),(.5+.3*k,8.5,1.05)],.06,0xa8683a,6,4,irn(0xa8683a,1.2))
    return m
def c_under():
    m=M_('c_under');shaft(m,6.4,0x4a3a6e,0x9975e9);rn=random.Random(2);CR=lambda a,b,y0,y1:(lambda co,n,t:lerp(C(a),C(b),sstep(-.7,.95,n.x*-.35+n.y*.45+n.z*.55)*.75+.25*sstep(y0,y1,co.y)))
    corbel(m,4.6,6.6,1.12,2.6,0x4a3a6e,6)
    def crystal(p,D,L,r,a,b,n=6):
        q=V3(0,1,0).rotation_difference(D.normalized()).to_matrix().to_4x4();glo(m,ro(m,[(r*.55,0),(r*.86,L*.10),(r,L*.42),(r*.90,L*.70),(0,L)],p,0,n,CR(a,b,p[1],p[1]+L),q,angle=12))
    crystal((0,6.0,0),V3(0,1,0),14.2,1.75,0x5a2ac8,0xd8b8ff,7)
    for i in range(6):a=TAU*i/6+.2;D=V3(math.sin(a)*.62,1,math.cos(a)*.62);crystal((1.0*math.sin(a),6.1,1.0*math.cos(a)),D,(7.6,9.4)[i%2],(1.05,1.20)[i%2],(0x2a78d0,0x6a34d8)[i%2],(0xd0f4ff,0xe8c8ff)[i%2],6)
    for i in range(9):a=TAU*i/9;D=V3(math.sin(a)*1.5,1,math.cos(a)*1.5);crystal((1.8*math.sin(a),6.2,1.8*math.cos(a)),D,2.4+.9*(i%3),.42,(0x2ab0d8,0xb84ad8,0x4a5ae8)[i%3],(0xe0ffff,0xffd8ff,0xd0d8ff)[i%3],5)
    for i in range(14):a=i*2.4;y=1.0+.38*i;r=1.36-.05*y;M=TR(r*math.sin(a),y,r*math.cos(a))@RY(a);glo(m,ro(m,[(0,-.05),(.30,-.03),(.27,.07),(.13,.16),(0,.18)],(0,0,.05),0,10,lambda co,n,t:lerp(C(0x3ac8b8),C(0xf0fff4),sstep(-.2,1,n.y)),M@Matrix.Scale(1.0+.4*(i%3==0),4)))
    for i in range(7):a=TAU*i/7+.1;L=rn.uniform(.8,1.9);ro(m,[(0,-L),(.09,-L*.5),(.20,0),(0,.1)],(2.35*math.sin(a),6.45,2.35*math.cos(a)),0x5a4a80,6,ST(0x5a4a80))
    return m
def c_shire():
    m=M_('c_shire');n=8;WB=lambda co,nn,t:C(0xf4ecd8)*lerp(.68,1.05,sstep(-.6,.85,nn.y*.5+nn.z*.4+.2))*(1-.10*(math.sin(co.y*21)>.80));m.loft([ng(n,1.60,-1.4),ng(n,1.60,.05),ng(n,1.54,1.8),ng(n,1.62,1.9),ng(n,1.62,2.05)],ST(0xa8a094),angle=20)
    for r in range(4):[bx(m,(.56,.36,.10),tuple(RY(TAU*k/8)@V3(x,.28+.44*r,1.60*math.cos(math.pi/8)-.012*r)),vr(0xb0a89c,.12),RY(TAU*k/8),paint=ST(vr(0xb0a89c,.12)),bev=.03) for k in range(8) for x in((-.30,.30) if r%2 else (0,)) if not(k==0 and r<4)]
    m.loft([ng(n,1.54,2.0),ng(n,1.40,5.4),ng(n,1.28,9.2)],WB,angle=20,caps=False);[m.tube([V3(q*math.sin(TAU*(i+.5)/n),y,q*math.cos(TAU*(i+.5)/n)) for q,y in((1.56,2.0),(1.42,5.4),(1.30,9.2))],.07,6,wd(0x5a3a26),angle=50) for i in range(n)]
    dor(m,1.50,1.72,.86,0x3f7a4a,0x5a3a26,1);m.loft([ng(8,1.36,4.55),ng(8,2.55,5.25),ng(8,2.62,5.42),ng(8,1.3,5.44)],wd(0x8a5c38),angle=20,caps=False);rail(m,5.42,2.48,.80,8,0x5a3a26,4,0x5a3a26);[tb(m,[(1.38*math.sin(a),3.7,1.38*math.cos(a)),(2.3*math.sin(a),5.2,2.3*math.cos(a))],.075,0x5a3a26,7,1) for a in [TAU*(i+.5)/8 for i in range(8)]]
    for y,ks in((3.3,(1,3,5,7)),(7.4,(0,2,4,6))):[win(m,RY(TAU*k/8)@TR(0,y,(1.54-.026*(y-2)*1.4)*math.cos(math.pi/8)+.03),.46,.66,0x5a3a26,1,0x3f7a4a if y>5 else None) for k in ks]
    m.loft([ng(n,1.36,9.1),ng(n,2.1,9.35),ng(n,2.12,9.6),ng(n,1.9,11.7)],WB,angle=20,caps=False);[m.loft([ng(n,q,y),ng(n,q+.10,y+.06),ng(n,q+.10,y+.20),ng(n,q,y+.26)],wd(0x5a3a26),caps=False,angle=20) for q,y in((2.08,9.32),(1.88,11.55))];roof8(m,11.75,2.85,3.0,0xa8322a,8,7,.12,1,None,5,1.15)
    ro(m,[(.44,-1.2),(.46,.55),(.62,.62),(.62,.92),(.40,1.06),(0,1.10)],(0,10.5,1.75),0,14,wd(0x7a4a30),RX(math.pi/2-.06));ball(m,.36,irn(RED,1.0),M=TR(0,10.55,2.95),seg=12,rows=8)
    for k in range(4):                                            # the sails: a stock, a ladder of laths, cloth on the laths
        M=TR(0,10.5,2.62)@RX(-.06)@RZ(TAU*k/4+.54);m.box((.26,6.3,.24),wd(0x6a442c),bevel=.03,segs=1,M=M@TR(0,3.1,0));[m.box((1.45,.075,.07),wd(OAK),bevel=.01,segs=1,M=M@TR(.70,1.35+.50*j,.05+.02*j)) for j in range(10)];m.box((.08,4.9,.07),wd(OAK),bevel=.01,segs=1,M=M@TR(1.42,3.6,.14));m.box((.08,4.9,.07),wd(OAK),bevel=.01,segs=1,M=M@TR(.72,3.6,.10))
        G=[[M@V3(lerp(.14,1.40,u),1.35+4.5*v,.15+.09*v+.05*math.sin(v*9*math.pi)*math.sin(math.pi*u)) for u in(0,.25,.5,.75,1)] for v in [j/18 for j in range(19)]];cloth(m,G,lambda co:C(0xf8ead0)*.98)
    tb(m,[(.9,12.4,-1.9),(.5,13.4,-3.6)],.09,0x6a442c,7,1);[tb(m,[(-1.3*0+s*.25,5.5,-2.5),(s*.10,12.6,-3.3)],.05,0x6a442c,6,1) for s in(-1,1)]
    for s,x in((-1,-1.15),(1,1.2)):sackx=TR(x,.0,1.35);ro(m,[(0,0),(.24,.02),(.28,.24),(.20,.46),(.07,.54),(.13,.64)],(x,.0,1.25),0xc8a870,10)
    return m
def c_empire():
    m=M_('c_empire');MB=lambda c=0xf4eee0:ST(c,.68,1.06,.05,1.2);shaft(m,5.6,0xece4d0,GOLD);corbel(m,4.3,6.2,1.12,4.3,0xe8e0cc);m.loft([ng(8,4.5,6.2),ng(8,4.5,6.45),ng(8,4.25,6.5),ng(8,4.25,6.75),ng(8,.2,6.77)],MB(),angle=20,caps=False)
    for i in range(8):
        a=TAU*(i+.5)/8;x,z=3.45*math.sin(a),3.45*math.cos(a);m.lathe([(.50,0),(.52,.12),(.40,.24),(.36,.34),(.30,5.1),(.36,5.25),(.50,5.45),(.50,5.62)],16,MB(0xfaf4e6),deform=lambda v,a_:V3(v.x*(1-.05*(round(a_/TAU*16)%2)*(.34<v.y<5.1)),v.y,v.z*(1-.05*(round(a_/TAU*16)%2)*(.34<v.y<5.1))),M=TR(x,6.75,z),angle=40,caps=False);m.box((1.12,.16,1.12),MB(),bevel=.03,segs=1,M=TR(x,12.42,z)@RY(a))
    m.loft([ng(8,1.55,6.7),ng(8,1.5,12.4)],MB(0xe4dcc8),angle=20,caps=False);[plate(m,[(-.42,-1.5),(.42,-1.5),(.42,1.3),(0,1.7),(-.42,1.3)],0,.05,irn(0xc8963f,1.0),M=RY(TAU*i/8)@TR(0,9.4,1.52*math.cos(math.pi/8)),bevel=.015) for i in range(8)]
    m.loft([ng(8,4.15,12.48),ng(8,4.15,12.95),ng(8,4.35,13.0),ng(8,4.35,13.3)],MB(),angle=20);m.loft([ng(8,4.38,13.02),ng(8,4.45,13.08),ng(8,4.45,13.22),ng(8,4.38,13.28)],brs(),caps=False,angle=20);[m.box((.22,.22,.10),MB(0xd0c8b4),bevel=.02,segs=1,M=RY(TAU*i/8)@TR(-1.35+.45*j,12.72,4.15*math.cos(math.pi/8)+.03)) for i in range(8) for j in range(7)]
    m.lathe([(3.9,13.3),(3.85,13.5),(3.3,13.55),(3.2,13.75),(2.6,13.8),(2.5,14.0),(0,14.05)],32,MB(),caps=False,angle=30)
    for s in(-1,1):                                               # the sun, with a face of plain gold to each side
        M=TR(0,17.2,0)@RY(0 if s>0 else math.pi);ro(m,[(2.0,0),(2.12,.10),(2.06,.22),(1.84,.26),(1.82,.14)],(0,0,0),0,40,irn(GOLD,1.2),M@RX(math.pi/2),caps=False);ro(m,[(1.84,.12),(1.3,.24),(.7,.34),(0,.38)],(0,0,0),0,40,irn(0xffa838,1.1),M@RX(math.pi/2));m.tube([M@V3(1.05*math.sin(a),1.05*math.cos(a),.30) for a in [TAU*i/32 for i in range(33)]],.05,6,irn(0xfff0b0,1.2),angle=60)
        for i in range(8):a=TAU*i/8;m.box((.10,.55,.05),irn(0xfff0b0,1.2),bevel=.015,segs=1,M=M@RZ(a)@TR(0,1.45,.22))
    for i in range(20):a=TAU*i/20;L=(1.75,1.05)[i%2];m.loft([[TR(0,17.2,0)@RZ(-a)@V3(x*(.30 if i%2==0 else .22)*q+.12*math.sin(y*3)*(i%2),2.02+L*y,z*.10*q) for x,z in((-1,0),(0,-1),(1,0),(0,1))] for y,q in((0,1),(.35,.86),(.7,.5),(1.0,.04))],irn((GOLD,0xe8782a)[i%2],1.2),angle=25)
    for s in(-1,1):m.tube(spline([V3(s*.7,14.0,0),V3(s*1.5,14.6,0),V3(s*1.7,15.6,0)],4),.16,7,irn(GOLD,1.1),angle=60);[lf(m,(s*(3.35-.0*k),13.55,-.9+.6*k),(s*.5,1.5,0),(0,0,1),1.1,.12,0x2f7a3a,0x9ad868) for k in range(4)]
    for i in range(8):a=TAU*i/8;M=RY(a)@TR(0,0,4.25*math.cos(math.pi/8));p=M@V3(0,6.35,.12);ro(m,[(.34,-.04),(.36,.04),(.24,.10),(0,.12)],tuple(p),0,16,brs(),RY(a)@RX(math.pi/2));m.tube(spline([M@V3(-1.35,6.62,.12),M@V3(-.7,6.18,.20),M@V3(-.05,6.40,.16)],4),.075,6,wd(0x3a7a3a),angle=60);m.tube(spline([M@V3(1.35,6.62,.12),M@V3(.7,6.18,.20),M@V3(.05,6.40,.16)],4),.075,6,wd(0x3a7a3a),angle=60)
    return m
def c_giant():
    m=M_('c_giant');K=lambda co,n,t:lerp(C(0x3a2618),C(0x92643c),sstep(-.7,.9,n.z*.4+n.y*.5+.2))*(1+.16*noise(co,1.8))*(1+.12*math.sin(math.atan2(co.x,co.z)*13+co.y*.9))
    m.lathe([(0,-1.4),(1.95,-1.4),(1.62,-.1),(1.46,1.2),(1.36,4),(1.30,9),(1.55,12.5),(2.0,14),(0,14.5)],26,K,deform=lambda v,a:V3(v.x*(1+.07*math.sin(a*6+v.y*.3)),v.y,v.z*(1+.07*math.sin(a*6+v.y*.3))),angle=60)
    for k in range(6):a=TAU*k/6;D=V3(math.sin(a),0,math.cos(a));m.tube(spline([D*1.0+V3(0,6.0,0),D*2.6+V3(0,7.6,0),D*3.9+V3(0,9.7,0)],5),lambda u:.42-.22*u,8,K,angle=60);m.tube(spline([D*1.3+V3(0,12.6,0),D*3.0+V3(0,14.2,0),D*4.4+V3(0,15.6,0)],5),lambda u:.50-.26*u,8,K,angle=60)
    y=9.9;m.loft([ng(12,1.4,y-.12),ng(12,4.75,y-.16),ng(12,4.75,y+.04),ng(12,1.4,y+.06)],wd(LTW),angle=20,caps=False);[m.loft([ng(12,q-.02,y+.05),ng(12,q,y+.07),ng(12,q+.02,y+.05)],wd(0x7a5230),caps=False) for q in(2.2,3.0,3.8)];rail(m,y+.05,4.55,.95,12,0x5a3a26,3,0x5a3a26);posts(m,y+.05,3.9,2.7,0x6a4630,12,1,.13)
    for r,(q0,yy) in enumerate(((5.3,12.7),(4.3,13.35),(3.3,14.0))):
        k=48;R0=[];R1=[]
        for i in range(k):a=TAU*i/k;j=-.18*(i%2)-.07*math.sin(i*2.3+r);R0.append(V3(q0*math.sin(a),yy+j,q0*math.cos(a)));R1.append(V3((q0-1.25)*math.sin(a),yy+.86,(q0-1.25)*math.cos(a)))
        m.loft([[p+V3(0,.10,0)-V3(p.x*.04,0,p.z*.04) for p in R0],R0,R1],lambda co,n,t:lerp(C(0x2f5a2c),C(0x86b858),sstep(-.5,.9,n.y))*(1.06 if t%2 else .90),caps=False,angle=34)
    for i in range(4):a=TAU*i/4+.35;M=RY(a)@TR(0,y+.06,1.40);dor(m,0,1.9,.9,0x6a3f2a,0x4a3020,1,0,0,M@TR(0,0,.05)) if i%2==0 else win(m,M@TR(0,1.4,.06),.6,.7,0x4a3020,1,None,1,1)
    for i in range(6):a=TAU*(i+.5)/6;p=V3(4.75*math.sin(a),12.5,4.75*math.cos(a));tb(m,[p,p-V3(0,.45,0)],.02,CRM,4,1);lantern(m,(p.x,p.y-1.62,p.z),.56,0xffa83a,0xfff2b0,0x4a3020,6)
    for i,(x,yy,z,s) in enumerate(((0,18.6,0,3.9),(3.3,17.0,1.2,2.6),(-3.4,17.2,.8,2.7),(.5,16.8,3.4,2.6),(-.6,16.9,-3.4,2.7),(2.6,17.4,-2.6,2.2),(-2.5,17.6,-2.6,2.3),(-1.4,20.6,.8,2.3),(1.5,20.8,-.5,2.2))):tuft(m,x,yy,z,s,0x23602e,0x8aca5c,.74,i*1.9,15,9)
    for s in(-1,1):tb(m,[RY(.9)@V3(s*.26,.0,2.5),RY(.9)@V3(s*.24,y+.9,4.72)],.055,0x7a5a38,6,1)
    for i in range(25):u=(i+.5)/25.5;tb(m,[RY(.9)@V3(-.26,(y+.9)*u,2.5+2.22*u),RY(.9)@V3(.26,(y+.9)*u,2.5+2.22*u)],.034,LTW,5,1)
    return m
def c_bright():
    m=M_('c_bright');n=16;WH=lambda c=0xfbf8f0:ST(c,.72,1.06,.04,1.2);m.lathe([(1.60,-1.4),(1.60,.30),(1.50,.42),(1.46,.60)],n,WH(0xd8d4c8),angle=25,caps=False);prf=[(1.46,.6),(1.36,3),(1.24,6),(1.14,9),(1.08,11.6)];rr=lambda y:lerp(1.46,1.08,((y-.6)/11)**.85)
    m.lathe([(rr(y),y) for y in(.6,2,4,6,8,10,11.6)],n*2,WH(),caps=False)
    for y0 in(1.6,4.6,7.6):m.lathe([(rr(y0)+.0,y0-.04),(rr(y0)+.06,y0),(rr(y0+.75)+.06,y0+.75),(rr(y0+1.5)+.06,y0+1.5),(rr(y0+1.5)+.0,y0+1.54)],n*2,ST(BLU,.72,1.10,.04),caps=False)
    for k,(y,a) in enumerate(((3.75,.0),(3.75,math.pi),(6.85,1.57),(6.85,-1.57),(9.7,.0),(9.7,math.pi))):win(m,RY(a)@TR(0,y,rr(y)+.0),.36,.58,BLU,1,None,1,1)
    dor(m,1.46,1.55,.80,BLU,0xe8e4d8,1);m.lathe([(1.08,10.6),(1.5,11.3),(2.35,12.2),(2.75,12.8),(2.80,13.0),(2.80,13.2),(0,13.22)],n*2,ST(BLU,.66,1.12,.05),angle=25,caps=False);[m.tube(spline([RY(TAU*i/12)@V3(0,10.7,1.12),RY(TAU*i/12)@V3(0,11.6,1.85),RY(TAU*i/12)@V3(0,12.75,2.72)],4),.075,6,WH(),angle=60) for i in range(12)];rail(m,13.2,2.68,.90,12,0xf4f0e6,3)
    m.lathe([(1.75,13.2),(1.75,13.75),(1.62,13.85)],n*2,WH(),caps=False,angle=30);[tb(m,[(1.60*math.sin(a),13.8,1.60*math.cos(a)),(1.60*math.sin(a),16.5,1.60*math.cos(a))],.075,GOLD,7,1,brs()) for a in [TAU*i/8 for i in range(8)]];[m.tube([V3(1.61*math.sin(a),y,1.61*math.cos(a)) for a in [TAU*i/32 for i in range(33)]],.05,6,brs(),angle=60) for y in(14.7,15.6)]
    glo(m,m.lathe([(0,14.0),(.62,14.1),(.98,14.7),(1.05,15.2),(.98,15.7),(.62,16.3),(0,16.4)],20,lambda co,nn,t:lerp(C(0xffc83a),C(0xfffbe0),sstep(-.3,.9,nn.z*.5+nn.y*.3+.4)),deform=lambda v,a:V3(v.x*(1+.05*math.cos(a*10)),v.y,v.z*(1+.05*math.cos(a*10))),angle=40));m.lathe([(.5,13.8),(.55,13.9),(.32,14.05)],14,brs(),caps=False);m.lathe([(1.72,16.4),(2.05,16.5),(2.05,16.75),(1.85,16.85)],n*2,WH(),caps=False,angle=30)
    m.lathe([(2.02,16.72),(2.0,17.2),(1.78,17.9),(1.32,18.6),(.72,19.1),(.26,19.4)],24,lambda co,nn,t:lerp(C(0x1f4f8a),C(0x7ac0f4),sstep(-.6,.9,nn.y*.7+nn.z*.4)),deform=lambda v,a:V3(v.x*(1+.02*abs(math.sin(a*8))),v.y,v.z*(1+.02*abs(math.sin(a*8)))),angle=60,caps=False);finial(m,(0,19.35,0),1.0);tb(m,[(0,20.4,0),(0,21.6,0)],.04,GOLD,6,1,brs());plate(m,[(-.75,-.10),(.35,-.10),(.35,-.26),(.85,0),(.35,.26),(.35,.10),(-.75,.10),(-.95,.24),(-.95,-.24)],-.025,.025,irn(GOLD,1.2),M=TR(0,21.3,0),bevel=.008)
    for i in range(5):bx(m,(1.5-.0*i,.16,.34),(0,.08+.0-.16*0,1.72+.30*i-.0),0,paint=WH(0xe8e4d8),bev=.02) if i<1 else None
    return m
def c_market():
    m=M_('c_market');shaft(m,8.0,0x8a5232,GOLD,1);corbel(m,6.6,8.4,1.10,4.95,0x8a5232,10,1);m.loft([ng(10,5.1,8.4),ng(10,5.1,8.62),ng(10,.3,8.64)],wd(LTW),angle=20,caps=False);rail(m,8.62,4.9,.85,10,0x5a3a26,4);posts(m,8.62,4.05,3.4,0x6a4030,10,1,.15);n=10
    for i in range(n):                                            # a stall in each bay, its goods set out along the rail
        M=RY(TAU*i/n)@TR(0,8.62,4.05*math.cos(math.pi/n));cl=(0xc83a34,0x1f8a7a,0xe09a28,0x6a3f9a,0x2f6ab0)[i%5]
        for j in range(5):x0=-1.18+2.36*j/5;x1=x0+2.36/5;c=cl if j%2==0 else 0xfff4dc;G=[[M@V3(x,yy,zz) for x in(x0,(x0+x1)/2,x1)] for yy,zz in((2.95,.05),(2.62,.62),(2.22,1.16),(1.98,1.20))];cloth(m,G,c)
        m.box((2.2,.09,.62),wd(0xa87a48),bevel=.02,segs=1,M=M@TR(0,.98,.32));k=i%5
        for j in range(5):
            x=-.86+.43*j
            if k==0:ball(m,.16,wd((0xe8882a,0xc83a2e,0x8ab83a)[j%3]),M=M@TR(x,1.17,.34),seg=9,rows=6)
            elif k==1:ro(m,[(.13,0),(.17,.05),(.12,.22),(.07,.28),(.10,.34)],(0,0,0),(0xb8582a,0x2f7a6a,0xe0a848)[j%3],10,None,M@TR(x,1.02,.34),caps=False)
            elif k==2:m.box((.34,.14+.07*(j%3),.30),wd((0xc83a5a,0x3a6ab0,0xe8c060)[j%3]),bevel=.03,segs=1,M=M@TR(x,1.12+.035*(j%3),.34)@RY(.1*j))
            elif k==3:ro(m,[(0,0),(.15,0),(.17,.10),(.10,.20),(0,.23)],(0,0,0),(0xd8a848,0x9a4a2a,0xe8d8a8)[j%3],9,None,M@TR(x,1.02,.34))
            else:ro(m,[(0,0),(.08,0),(.09,.16),(.04,.24),(.04,.32),(0,.32)],(0,0,0),(0x7a2a6a,0x2f8a4a,0x2a6ab0)[j%3],8,irn((0x9a3a8a,0x3fa05a,0x3a80c8)[j%3]),M@TR(x,1.02,.34))
        hang(m,(0,0,0),1.5,1.75,(JADE,GOLD,RED,0x6a3f9a,BLU)[i%5],i,1,RY(TAU*i/n)@TR(0,8.45,5.15*math.cos(math.pi/n)+.03),5)
    m.loft([ng(10,4.25,11.95),ng(10,4.45,12.02),ng(10,4.45,12.25),ng(10,4.2,12.3)],irn(GOLD,1.0),angle=20,caps=False);roof8(m,12.2,5.4,2.1,0xb8392e,10,6,.42,0,GOLD,5,1.35)
    m.lathe([(2.05,14.0),(2.15,14.12),(2.15,14.45),(1.95,14.55)],24,irn(GOLD,1.1),caps=False,angle=30);k=12;m.lathe([(1.95,14.5),(2.45,15.1),(2.72,15.9),(2.52,16.8),(1.95,17.7),(1.15,18.5),(.45,19.2),(.18,19.8)],48,lambda co,nn,t:lerp(C(0x5a1f5a),C(0xd868b8),sstep(-.6,.9,nn.y*.6+nn.z*.45+.1)) if int((math.atan2(co.x,co.z)/TAU+1)*k)%2 else lerp(C(0xa8741a),C(0xffdf80),sstep(-.6,.9,nn.y*.6+nn.z*.45+.1)),deform=lambda v,a:V3(v.x*(1+.05*abs(math.sin(a*k/2))),v.y,v.z*(1+.05*abs(math.sin(a*k/2)))),angle=60,caps=False);finial(m,(0,19.7,0),1.3)
    for i in range(20):a=TAU*i/20;p=V3(5.0*math.sin(a),12.05,5.0*math.cos(a));lantern(m,(p.x*1.0,p.y-.95,p.z*1.0),.34,0xffb84a,0xfff4c0,GOLD) if i%2==0 else None
    return m
def c_dream():
    m=M_('c_dream');shaft(m,6.6,0x7a5ab8,ICE);corbel(m,5.4,6.9,1.10,2.1,0x7a5ab8);glo(m,ball2(m,2.25,lambda co,n,t:lerp(lerp(C(0x4a2ab8),C(0xff9ad8),sstep(-.6,.9,n.y*.5+n.z*.3+.55*math.sin(co.y*1.7+math.atan2(co.x,co.z)*2))),C(0xfff4ff),.55*sstep(.5,1,n.y*.5+n.z*.6)),TR(0,11.2,0)))
    for i in range(6):a=TAU*i/6;m.tube(spline([V3(2.0*math.sin(a),6.8,2.0*math.cos(a)),V3(2.7*math.sin(a+.3),7.7,2.7*math.cos(a+.3)),V3(2.0*math.sin(a+.6),8.7,2.0*math.cos(a+.6)),V3(1.2*math.sin(a+.7),9.15,1.2*math.cos(a+.7))],5),lambda u:.17-.08*u,7,irn(GOLD,1.1),angle=60)
    PL=((0x3a7ad8,0xd0f0ff,.52),(0xe8783a,0xffe0a0,.44),(0x3ab890,0xe0ffe8,.36),(0xd84a8a,0xffd0e8,.58))
    for i in range(4):
        q=5.55-.62*i;M=TR(0,11.2,0)@RY(i*1.1)@RX(.35+i*.62)@RZ(i*.35);col=(GOLD,0x7ad8f0)[i%2];m.tube([M@V3(q*math.sin(a),0,q*math.cos(a)) for a in [TAU*k/64 for k in range(65)]],.15,8,irn(col,1.2),angle=60)
        for k in range(16):a=TAU*k/16;ro(m,[(.16,-.05),(.21,0),(.16,.05)],tuple(M@V3(q*math.sin(a),0,q*math.cos(a))),0,8,irn((0x7ad8f0,GOLD)[i%2],1.2),M.to_3x3().to_4x4()@RY(a)@RZ(math.pi/2),caps=False) if k%2==0 else None
        a=1.0+i*1.8;p=M@V3(q*math.sin(a),0,q*math.cos(a));c0,c1,r=PL[i];glo(m,m.lathe([(r*math.sin(math.pi*j/10),-r*math.cos(math.pi*j/10)) for j in range(11)],16,lambda co,n,t,c0=c0,c1=c1:lerp(C(c0),C(c1),sstep(-.7,.9,n.y*.6+n.z*.5+.35*math.sin(co.y*9))),M=TR(*p),angle=60));
        if i in(0,3):m.lathe([(r*1.35,-.02),(r*1.95,0),(r*1.35,.02)],24,irn(0xf4e0b0,1.2),M=TR(*p)@RX(.5)@RZ(.3),caps=False,angle=20)
    for i in range(14):                                           # stars on wires
        a=i*2.4;y=7.6+.66*(i%12);r=2.9+.5*(i%3);p=V3(r*math.sin(a),y,r*math.cos(a));M=TR(*p)@RY(a);pts=[((.26 if k%2==0 else .11)*math.sin(TAU*k/10),(.26 if k%2==0 else .11)*math.cos(TAU*k/10)) for k in range(10)];glo(m,(plate(m,pts,-.03,.03,lambda co,n,t:C(0xffe89a),M=M,bevel=0,ao=0),m.parts[-1][0])[1])
    glo(m,ball2(m,.72,lambda co,n,t:lerp(C(0xffc83a),C(0xfffbe0),sstep(-.5,.9,n.y+n.z*.4)),TR(0,17.6,0)));tb(m,[(0,13.4,0),(0,16.9,0)],.06,GOLD,6,1,brs());m.lathe([(1.0,-.03),(1.45,0),(1.0,.03)],32,irn(0xf4e0b0,1.2),M=TR(0,17.6,0)@RX(.35),caps=False,angle=20);return m
def c_godbones():
    m=M_('c_godbones');BN=lambda co,n,t:C(0xf4ead0)*lerp(.58,1.06,sstep(-.7,.9,n.y*.6+n.z*.45+.1))*(1+.07*noise(co,1.5));m.loft([ng(8,1.60,-1.4),ng(8,1.60,.2),ng(8,1.48,.32),ng(8,1.40,.9),ng(8,1.15,1.05)],ST(0xa8845c),angle=20)
    for i in range(9):                                            # the back of a god, bone on bone
        y=1.0+1.38*i;s=1.0-.045*i;m.lathe([(.62*s,0),(.95*s,.10),(.78*s,.45),(.74*s,.62),(.92*s,.98),(.66*s,1.16)],14,BN,M=TR(0,y,0),angle=50,caps=False);m.lathe([(.60*s,1.10),(.66*s,1.24),(.60*s,1.40)],12,wd(0xb8906a),M=TR(0,y,0),caps=False,angle=50)
        m.tube(spline([V3(0,y+.55,-.7*s),V3(0,y+.45,-1.25*s),V3(0,y+.05,-1.75*s)],3),lambda u:.24*s*(1-.55*u),8,BN,angle=60);[m.tube(spline([V3(q*.6*s,y+.55,0),V3(q*1.15*s,y+.75,-.15),V3(q*1.55*s,y+.95,-.25)],3),lambda u:.20*s*(1-.45*u),8,BN,angle=60) for q in(-1,1)] if i>1 else None
    for i in range(5):                                            # ribs, sweeping round to the front, above anybody's head
        y=5.3+1.55*i;w=5.2-.62*i
        for s in(-1,1):m.tube(spline([V3(s*.7,y+.2,-.25),V3(s*w*.62,y+1.15,-.55),V3(s*w,y+.75,.55),V3(s*w*.92,y-.55,1.95),V3(s*w*.52,y-1.35,2.75)],6),lambda u,i=i:(.34-.028*i)*(1-.45*u)+.05*(u>.94),9,BN,angle=60)
    for s in(-1,1):m.tube(spline([V3(s*.5,12.7,.35),V3(s*1.8,13.0,1.3),V3(s*2.9,12.8,.8)],4),lambda u:.24,9,BN,angle=60)
    skull(m,(0,13.0,.45),14.5,None,0xf4e8cc)
    for s in(-1,1):m.tube(spline([V3(s*1.35,13.85,.1),V3(s*2.7,14.45,.0),V3(s*3.5,15.85,.35),V3(s*3.3,17.35,1.0)],6),lambda u:.44*(1-.88*u)+.02,10,lambda co,n,t:lerp(C(0x8a6a48),C(0xf4e4c0),sstep(15.6,18.6,co.y))*lerp(.66,1.05,sstep(-.7,.9,n.y+n.z*.4)),angle=60)
    for i in range(8):a=TAU*i/8;p=RY(a)@V3(0,.35,1.62);tb(m,[p,p+V3(0,.35,0)],.05,CRM,7,1,lambda co,n,t:C(0xf8f0d8)*lerp(.75,1.05,sstep(-.5,.9,n.y+n.z)));flame(m,(p.x,p.y+.36,p.z),.55,2,i)
    for y,s in((4.0,1),(8.0,-1)):Q=[V3(1.0*math.sin(a),y+.35*math.sin(a*2),1.0*math.cos(a)) for a in [TAU*k/20 for k in range(21)]];m.tube(Q,.06,6,wd(0xa82a2a),angle=60);[hang(m,(s*(-.5+.5*k),y-.05,1.08),.34,1.1+.2*(k%2),0xa82a2a if k%2 else 0xe8b428,k,1,n=4) for k in range(3)]
    return m
def c_hive():
    m=M_('c_hive');shaft(m,6.4,0xb8702a,0xffc84a,0,6,1.28,1.05);corbel(m,3.8,6.0,1.10,2.9,0xb8702a,6);WX=lambda c:(lambda co,n,t:C(c)*lerp(.60,1.14,sstep(-.6,.85,n.y*.6+n.z*.4+.15))*(1+.05*noise(co,2)));hexa=lambda x,y,r,z:[V3(x+r*math.sin(TAU*i/6),y+r*math.cos(TAU*i/6),z) for i in range(6)]
    cells=[(0,10),(0,6.35),(0,13.65),(3.16,8.18),(3.16,11.82),(-3.16,8.18),(-3.16,11.82)]
    for j,(x,y) in enumerate(cells):
        m.loft([hexa(x,y,2.06,z) for z in(-1.5,-1.35,1.35,1.5)][::-1],WX(0xd8963a),angle=20,caps=False)
        for s in(-1,1):
            z=s*1.5;m.tube([V3(x+2.0*math.sin(TAU*i/6),y+2.0*math.cos(TAU*i/6),z) for i in range(7)],.24,6,WX(0xffcf5a),angle=40);Q=hexa(x,y,1.86,z*.80);ob=m.mesh(Q,[(0,1,2,3,4,5)],WX(0x9a5a1c),ao=0);orient(ob,V3(0,0,s))
            if j%2==0 or j==3:                                    # sealed honey, bright as a lamp
                glo(m,m.lathe([(1.70,0),(1.62,.22),(1.05,.52),(0,.66)],6,lambda co,n,t:lerp(C(0xf09a10),C(0xffec9a),sstep(-.1,1,abs(n.z)*.7+n.y*.4)),M=TR(x,y,z*.80)@RX(s*math.pi/2)@RY(0 if s>0 else math.pi),angle=30))
            else:[m.tube([V3(x+q*math.sin(TAU*i/6),y+q*math.cos(TAU*i/6),z*(.80-.10*k)+s*.02) for i in range(7)],.10,5,WX(0xe8a838),angle=40) for k,q in enumerate((1.45,1.0,.55))]
    rn=random.Random(3)
    for x,y in((-3.16,6.1),(3.16,6.1),(0,4.3),(-1.6,5.4),(1.6,5.4),(-4.6,7.0),(4.6,7.0)):
        for z in(-1.0,.2,1.1):L=rn.uniform(.35,1.5);glo(m,ro(m,[(0,-L-.10),(.13,-L+.02),(.15,-L+.12),(.06,-L*.6),(.09,-.1),(.20,.12)],(x+rn.uniform(-.2,.2),y+.12,z),0,8,lambda co,n,t:lerp(C(0xf0a018),C(0xffeeb0),sstep(-.2,.9,n.z*.6+n.y*.4)),caps=False))
    for i in range(4):tb(m,[(0,15.4,0),(.0,16.0,0)],.10,GOLD,6,1) if i==0 else None
    m.loft([[V3(.95*q*math.sin(TAU*i/6),15.6+yy,.95*q*math.cos(TAU*i/6)) for i in range(6)] for yy,q in((-.1,1.0),(.25,1.35),(.45,1.35),(1.3,.55),(2.3,.04))],irn(GOLD,1.2),angle=20)
    for i in range(5):                                            # brass bees, on wires
        a=TAU*i/5+.3;p=V3(4.9*math.sin(a),14.2+.7*(i%2),2.6*math.cos(a));M=TR(*p)@RY(a+1.57);tb(m,[(p.x*.35,14.6,p.z*.3),(p.x*.7,15.2,p.z*.7),tuple(p+V3(0,.2,0))],.025,IR,5,4,irn());ro(m,[(0,-.42),(.16,-.30),(.24,-.05),(.20,.20),(.12,.30)],(0,0,0),0,10,lambda co,n,t,p=p,M=M:C(0x3a2414) if math.sin((M.inverted()@co).z*24)>.2 else irn(GOLD,1.2)(co,n,t),M@RX(math.pi/2));ball(m,.15,irn(0x5a3a1a),M=M@TR(0,.02,.40),seg=9,rows=6);[lf(m,tuple(M@V3(s*.10,.16,.0)),tuple((M.to_3x3()@V3(s*1.0,.75,-.25))),(0,1,0),.62,.15,0xd8f0ff,0xffffff) for s in(-1,1)]
    return m
