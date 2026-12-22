# forge.py: shared parts for the big armoury (Art 18). Everything here is painted colour (zone 255), +Y up, metres.
from named import *
def met(h,lo=.80,hi=1.16,nz=.05,f=26):
    c=srgb(h); return lambda co,n,t: np.minimum(1,c*lerp(lo,hi,sstep(-.75,.95,n.y*.55+n.z*.25+n.x*.35))*(1+nz*noise(co,f)))
def tone(h,y0=None,y1=None,lo=.80,hi=1.10,nz=.04,f=26,ax=1):
    c=srgb(h); return lambda co,n,t: np.minimum(1,c*(lerp(lo,hi,sstep(y0,y1,co[ax])) if y0 is not None else 1)*(1+nz*noise(co,f)))
def two(a,b,y0,y1,ax=1,nz=.04,f=26):
    A,B=srgb(a),srgb(b); return lambda co,n,t: np.minimum(1,lerp(A,B,sstep(y0,y1,co[ax]))*(1+nz*noise(co,f)))
def grain(a,b=None,f=300,k=1):
    A=srgb(a); B=srgb(b) if b else A*1.45; return lambda co,n,t: np.minimum(1,lerp(A,B,.5+.5*math.sin(co.x*f*2+co.z*f*1.6+3*noise(Vector((co.x*3,co.y,co.z*3)),7)))*k)
def spots(a,b,f=40,th=.25):
    A,B=srgb(a),srgb(b); return lambda co,n,t: B if noise(co,f)>th else A
def bpaint(h,edge=1.3,body=1,full=True,y0=.1,y1=.95,ro=None,tip=None):
    """paint for blade(): bright ground edge, darker fuller; optional second colour at the root or tip"""
    c=srgb(h);r=srgb(ro) if ro is not None else None;tp=srgb(tip) if tip is not None else None
    def f(co,n,k):
        j=k if k<8 else 14-k
        b=1 if k<0 else ({0:edge,6:edge,1:.96,5:.96,2:.70,4:.70,3:.76}.get(j,edge) if full else {0:edge,6:edge,7:edge,-1:edge}.get(j,.98 if j<3 else .84))
        q=c
        if r is not None:q=lerp(r,c,sstep(y0,lerp(y0,y1,.45),co.y))
        if tp is not None:q=lerp(q,tp,sstep(lerp(y0,y1,.6),y1,co.y))
        return np.minimum(1,q*b*body*lerp(.90,1.05,sstep(y0,lerp(y0,y1,.5),co.y)))
    return f
def crv(P,n=4,closed=False):
    if closed:
        P=[Vector((*p,0)) for p in P];N=len(P);out=[]
        for i in range(N):
            a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
            for k in range(n):
                t=k/n;q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);out.append((q.x,q.y))
        return out
    return [(p.x,p.y) for p in spline([(x,y,0) for x,y in P],n)]
def symm(P): # right half, top to bottom -> closed outline
    return list(P)+[(-x,y) for x,y in P[::-1] if abs(x)>1e-5]
def off(P,d):
    n=len(P);d=d if isinstance(d,(list,tuple)) else [d]*n;P=[Vector(p) for p in P]
    A=sum(P[i].x*P[(i+1)%n].y-P[(i+1)%n].x*P[i].y for i in range(n));s=1 if A>0 else -1;out=[]
    for i in range(n):
        e0=(P[i]-P[i-1]);e1=(P[(i+1)%n]-P[i])
        e0=e0.normalized() if e0.length>1e-9 else Vector((1,0));e1=e1.normalized() if e1.length>1e-9 else e0
        n0=Vector((-e0.y,e0.x))*s;n1=Vector((-e1.y,e1.x))*s;b=n0+n1;b=b.normalized() if b.length>1e-3 else n0
        out.append(tuple(P[i]+b*d[i]/max(.5,b.dot(n0))))
    return out
def edged(m,P,T,d,face,edge,M=None,e=.0004,angle=14,mid=None,**k):
    """flat piece with ground edges: outline P, half thickness T, inset d (number or per point; small = blunt)"""
    I=off(P,d);R=[]
    if mid:J=off(P,[x*mid[0] for x in (d if isinstance(d,(list,tuple)) else [d]*len(P))]);
    R=[[V3(x,y,T) for x,y in I]]+([[V3(x,y,T*mid[1]) for x,y in J]] if mid else [])+[[V3(x,y,e) for x,y in P],[V3(x,y,-e) for x,y in P]]+([[V3(x,y,-T*mid[1]) for x,y in J]] if mid else [])+[[V3(x,y,-T) for x,y in I]]
    m.loft(R,lambda co,n,t:face(co,n,t) if t<0 else edge(co,n,t),angle=angle,M=M,**k)
def slab(m,P,z0,z1,paint,bevel=.0022,M=None,**k): plate(m,P,z0,z1,paint,bevel=bevel,M=M,**k)
def both(f):  # do something on both faces: f(M,s)
    for s in(1,-1): f((Matrix() if s>0 else RY(math.pi)),s)
def rod(m,a,b,r,paint,seg=8,**k): m.tube([V3(*a),V3(*b)],r,seg,paint,angle=50,**k)
def torus(m,R,r,paint,M=None,seg=20,s2=7,**k): m.lathe([(R+r*math.cos(q),r*math.sin(q)) for q in[TAU*i/s2 for i in range(s2+1)]],seg,paint,M=M,angle=80,**k)
def crystal(m,M,r,h,a,b,seg=6,tilt=.3,base=.0,ao=.35):
    A,B=srgb(a),srgb(b);R=[[V3(r*(1-base)*math.cos(TAU*j/seg),0,r*(1-base)*math.sin(TAU*j/seg)) for j in range(seg)],[V3(r*math.cos(TAU*j/seg),h*.68+r*tilt*math.cos(TAU*j/seg),r*math.sin(TAU*j/seg)) for j in range(seg)],[V3(r*.04*math.cos(TAU*j/seg)+r*.1,h,r*.04*math.sin(TAU*j/seg)) for j in range(seg)]]
    m.loft(R,lambda co,n,t:np.minimum(1,lerp(A,B,sstep(-.5,.9,n.y*.5+n.x*.45+n.z*.35))*(1+.12*((t*5)%7)/7)),M=M,angle=5,ao=ao)
def leaf(m,M,L,w,a,b,curl=.25,t=.0016,n=7):
    A,B=srgb(a),srgb(b);R=[]
    for i in range(n+1):
        u=i/n;W=w*math.sin(math.pi*min(1,u*.92+.05))**.8*(1-.15*u)+.0003;z=curl*L*u*u;R.append([V3(-W,L*u,z+.18*W),V3(0,L*u,z+t),V3(W,L*u,z+.18*W),V3(0,L*u,z-t)])
    m.loft(R,lambda co,n,tt:lerp(A,B,.75 if tt%4 in(0,3) else .25),M=M,angle=30,ao=.5)
def feather(m,M,L,w,cols,t=.0014,n=9,bend=.1):
    c=[srgb(x) for x in cols];R=[]
    for i in range(n+1):
        u=i/n;W=w*(.35+.65*math.sin(math.pi*min(1,.15+u*.8)))*(1 if u<.85 else (1-(u-.85)/.16))+.0003;x=bend*L*u*u;R.append([V3(x-W,L*u-.25*W,0),V3(x,L*u,t),V3(x+W,L*u-.25*W,0),V3(x,L*u,-t)])
    m.loft(R,lambda co,nn,tt,I=(M.inverted() if M else None):c[min(len(c)-1,int(max(0,(I@co if I else co).y)/L*len(c)*.999))]*(1.06 if tt%2 else .9),M=M,angle=30,ao=.4)
    m.tube([V3(0,-L*.16,0),V3(0,0,0),V3(bend*L*.8,L*.88,0)],lambda u:t*1.7*(1-.8*u),4,hexc(0xf0e6d0),M=M,angle=60,ao=.2)
def tassel(m,p,L,h,cap=0xd9a441,r=.007,n=8):
    p=V3(*p);ball(m,r,hexc(cap),M=TR(*p),seg=8,rows=5)
    c=srgb(h);R=[]
    for i,(q,y) in enumerate(((.7,-.3),(1.15,-1),(1.3,-L/r*.45),(1.5,-L/r*.85),(1.1,-L/r))):R.append([p+V3(r*q*math.cos(TAU*j/n)*(1+.16*(j%2)),r*y-(.004*(j%2) if i==4 else 0),r*q*math.sin(TAU*j/n)*(1+.16*(j%2))) for j in range(n)])
    m.loft(R,lambda co,nn,t:c*(1.15 if t%2 else .82),angle=20,ao=.4)
def ribbon(m,P,w,h,t=.0012,h2=None,ao=.4):
    P=[V3(*p) for p in P];P=spline(P,3) if len(P)<9 else P;R=[];n=len(P);c=srgb(h);c2=srgb(h2) if h2 is not None else c*.78
    for i,p in enumerate(P):
        d=(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized();s=d.cross(V3(0,0,1));s=s.normalized() if s.length>.1 else V3(1,0,0);nr=s.cross(d).normalized();W=w(i/(n-1)) if callable(w) else w
        R.append([p-s*W,p+nr*t,p+s*W,p-nr*t])
    m.loft(R,lambda co,nn,k:c if k%4<2 else c2,angle=60,ao=ao)
def flame(m,M,r,h,cols,seg=7):
    a,b,c=[srgb(x) for x in cols];prof=[(0,-.02),(.72,.05),(1,.22),(.86,.42),(.5,.66),(.2,.86),(.02,1)]
    m.lathe([(r*q,h*y) for q,y in prof],seg,lambda co,n,t,I=(M.inverted() if M else Matrix()):(lambda u:lerp(c,b,sstep(.0,.35,u)) if u<.35 else lerp(b,a,sstep(.35,.95,u)))((I@co).y/h),deform=lambda v,an:v+V3(r*.35*math.sin(v.y/h*4.2),0,r*.2*math.sin(v.y/h*5+1)),M=M,angle=25,ao=0)
def gear(m,M,r,n,w,paint,hole=.45,depth=.2,bevel=.0012):
    P=[]
    for i in range(n):
        for da,q in((-.36,1-depth),(-.24,1),(.24,1),(.36,1-depth)):a=TAU*(i+da*1.0)/n;P.append((r*q*math.sin(a),r*q*math.cos(a)))
    slab(m,P,-w,w,paint,bevel=bevel,M=M)
    m.lathe([(r*hole*1.25,w*.6),(r*hole*1.25,w*1.35),(r*hole*.8,w*1.35),(r*hole*.7,w*.8)],16,paint,M=(M or Matrix())@RX(math.pi/2),angle=30)
    m.lathe([(r*hole*1.25,w*.6),(r*hole*1.25,w*1.35),(r*hole*.8,w*1.35),(r*hole*.7,w*.8)],16,paint,M=(M or Matrix())@RX(-math.pi/2),angle=30)
def fur(m,y,r,L,cols,n=12,rows=2,out=.6,M=None,seed=3,sq=1):
    rnd_=random.Random(seed);c=[srgb(x) for x in cols]
    for k in range(rows):
        for i in range(n):
            a=TAU*(i+.5*(k%2))/n+rnd_.uniform(-.1,.1);d=V3(math.sin(a),0,math.cos(a)*sq);l=L*rnd_.uniform(.8,1.2);sd=V3(d.z,0,-d.x).normalized();R=[]
            for j in range(4):
                u=j/3;q=d*(r+L*out*.5*math.sin(u*2.2))+V3(0,y+.012*k-l*u*.85+.2*L*math.sin(u*2.4),0);w=r*2.6/n*2.0*(1-u)**.7+.0004;R.append([q-sd*w,q+d*w*.5,q+sd*w,q-d*w*.3])
            C=c[(i+k)%len(c)];m.loft(R,lambda co,nn,t,C=C:C*(1.08 if nn.y>0 else .86),M=M,angle=50,ao=.6)
def skull(m,M,s,h=0xf0e8d2,eye=0x1c1620):
    c=srgb(h);bone=lambda co,n,t:c*lerp(.78,1.08,sstep(-.6,.8,n.y*.6+n.z*.4))
    m.loft([[V3(q.x*a*s,y*s,(q.z*b+z)*s) for q in ringpts(0,1,1,12,2.4)] for y,a,b,z in((-.98,.30,.22,.42),(-.90,.42,.34,.36),(-.55,.50,.46,.28),(-.42,.62,.60,.16),(-.1,.86,.86,.02),(.25,.96,1.02,-.06),(.62,.84,.92,-.08),(.9,.48,.55,-.08),(1.0,.1,.1,-.08))],bone,M=M,angle=50)
    for q in(1,-1):ball(m,.27*s,hexc(eye),M=M@TR(q*.40*s,.02*s,.72*s)@Matrix.Diagonal((1,1.05,.6,1)),seg=9,rows=6,ao=.2)
    slab(m,[(-.10*s,-.36*s),(.10*s,-.36*s),(0,-.14*s)],.72*s,.86*s,hexc(eye),M=M,bevel=0,ao=.2)
    for i in range(5):m.box((.13*s,.20*s,.07*s),bone,bevel=.02*s,segs=1,M=M@TR((i-2)*.165*s,-.72*s,(.72-.05*abs(i-2))*s))
def chain(m,P,r=.0050,w=.0013,h=0x9aa2aa):
    P=[V3(*p) for p in P]
    for i in range(len(P)-1):
        d=P[i+1]-P[i];c=(P[i]+P[i+1])/2;q=d.to_track_quat('Y','Z').to_matrix().to_4x4()
        m.lathe([(r*.62+w*math.cos(a),w*math.sin(a)) for a in[TAU*k/5 for k in range(6)]],8,met(h),M=Matrix.Translation(c)@q@RY(math.pi/2*(i%2))@RX(math.pi/2)@Matrix.Diagonal((1,1,max(1,d.length/r*.78),1)),angle=80,ao=.3)
def wrap(m,y0,y1,r,n,h,w=.0034,axis=None,seg=14):
    c=srgb(h);P=[]
    for i in range(n*10+1):
        u=i/(n*10);a=TAU*n*u;y=lerp(y0,y1,u);q=r(y) if callable(r) else r;o=axis(y) if axis else V3(0,0,0);P.append(V3(o.x+q*math.sin(a),y,o.z+q*math.cos(a)))
    m.tube(P,w,5,lambda co,nn,t:c*(1.12 if nn.y>.2 else .85),angle=70,ao=.4)
def bands(m,ys,r,h,paint,seg=14):
    for y in ys: band(m,y,r(y) if callable(r) else r,h,zone=None,paint=paint,seg=seg)
def pom(m,kind,y,h,s=1,gemc=None):
    p=met(h) if not callable(h) else h
    if kind=='ball':ball(m,.0225*s,p,M=TR(0,y,0));m.lathe([(.012*s,.022*s),(.017*s,.026*s),(.015*s,.034*s)],12,p,M=TR(0,y-.004*s,0),angle=35)
    elif kind=='disc':m.lathe([(0,-.014*s),(.017*s,-.014*s),(.026*s,-.008*s),(.0275*s,0),(.026*s,.008*s),(.017*s,.014*s),(0,.014*s)],16,p,M=TR(0,y,0)@RX(math.pi/2),angle=30);m.lathe([(.012*s,.022*s),(.016*s,.030*s),(.014*s,.036*s)],10,p,M=TR(0,y,0),angle=35)
    elif kind=='octa':m.lathe([(.012*s,.036*s),(.021*s,.030*s),(.028*s,.012*s),(.028*s,-.004*s),(.018*s,-.022*s),(0,-.026*s)],8,p,M=TR(0,y,0),angle=20,bevel=.0008)
    elif kind=='tear':m.lathe([(.012*s,.036*s),(.016*s,.028*s),(.026*s,.006*s),(.024*s,-.010*s),(.010*s,-.026*s),(0,-.030*s)],14,p,M=TR(0,y,0),angle=40)
    elif kind=='ring':torus(m,.0175*s,.0056*s,p,M=TR(0,y-.006*s,0)@RX(math.pi/2));m.lathe([(.012*s,.014*s),(.016*s,.022*s),(.014*s,.036*s)],10,p,M=TR(0,y,0),angle=35)
    elif kind=='cres':
        O=crv([(0,-.020*s),(.020*s,-.012*s),(.030*s,.006*s),(.030*s,.024*s),(.022*s,.010*s),(.010*s,.002*s),(0,0)],3);slab(m,symm(O),-.007*s,.007*s,p,M=TR(0,y+.004*s,0));m.lathe([(.010*s,.0*s),(.013*s,.020*s),(.014*s,.036*s)],10,p,M=TR(0,y,0),angle=35)
    if gemc:
        for q in(1,-1):gem(m,Fz(y+(.008*s if kind=='octa' else 0),q*(.0135 if kind=='disc' else .024)*s),.0105*s,*gemc)
def hilt(m,gr,mt,y0=-.052,y1=.068,r=.0165,turns=7,pm='octa',ps=1,gemc=None,bnd=True):
    grip(m,y0,y1,r,turns,paint=srgb(gr))
    if bnd:bands(m,(y1+.003,y0-.004),r+.0042,.011,met(mt))
    if pm:pom(m,pm,y0-.036*ps-.004,mt,ps,gemc)
def eyes_(m): pass
def poly(n,r,rot=0,sx=1,sy=1): return [(r*sx*math.sin(TAU*i/n+rot),r*sy*math.cos(TAU*i/n+rot)) for i in range(n)]
def star(n,r,q,rot=0): return [((r if i%2==0 else r*q)*math.sin(math.pi*i/n+rot),(r if i%2==0 else r*q)*math.cos(math.pi*i/n+rot)) for i in range(2*n)]
def pole(m,y0,y1,r,a,b=None,wob=.0012,seg=10,n=14,f=300): m.lathe([(0,y0)]+[(r(i/n) if callable(r) else r,lerp(y0,y1,i/n)) for i in range(n+1)]+[(0,y1)],seg,grain(a,b,f),angle=45,deform=(lambda v,an:v+V3(wob*math.sin(v.y*9),0,wob*math.cos(v.y*7)*.6)) if wob else None)
def bpole(m,y0,y1,r,a,b,knots=5,seg=10):  # bamboo
    P=[(0,y0)]
    for i in range(knots):
        ya,yb=lerp(y0,y1,i/knots),lerp(y0,y1,(i+1)/knots);P+=[(r*1.12,ya+.002),(r*.98,ya+.012),(r*.94,(ya+yb)/2),(r*.98,yb-.010),(r*1.12,yb-.002)]
    A,B=srgb(a),srgb(b);m.lathe(P+[(0,y1)],seg,lambda co,n,t:lerp(A,B,.5+.4*noise(co,14))*(1.12 if abs(((co.y-y0)/(y1-y0)*knots+.5)%1-.5)<.04 else 1),angle=40)
def smith(D):  # build helper: finish with a sensible reach
    return D
