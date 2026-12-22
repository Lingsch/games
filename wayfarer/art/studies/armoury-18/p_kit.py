# Furniture and fittings (Build 16.38): shared paints and joinery. Same measure as the game's own props: metres, floor at y 0, front is +z.
from goods import *
OAK,DK,LTW,IR,IRL,BR,STN,STL,CRM=0xa8703c,0x684024,0xc89456,0x474a56,0x80848f,0xdaa540,0x9094a2,0xc4c8d2,0xf0e6cc
def hx(h,k):return sum(int(min(255,max(0,((h>>s)&255)*k)))<<s for s in(16,8,0))
def mxh(a,b,t):return sum(int(lerp((a>>s)&255,(b>>s)&255,t))<<s for s in(16,8,0))
RND=random.Random(7)
def vr(h,a=.10):return hx(h,1+RND.uniform(-a,a))
def wd(h,a=.62,b=1.18,nz=.10,f=5):
    A=C(h);return lambda co,n,t:A*(lerp(a,b,sstep(-.9,.95,n.y*.85+n.z*.22))*(1+nz*noise(V3(co.x*f,co.y*f,co.z*f),2)))
def stn(h,a=.62,b=1.16,nz=.16,f=3):
    A=C(h);return lambda co,n,t:A*(lerp(a,b,sstep(-.9,.95,n.y*.8+n.z*.15))*(1+nz*noise(V3(co.x*f,co.y*f,co.z*f),2)))
def irn(h=IR,k=1.5):
    A=C(h);return lambda co,n,t:A*(lerp(.55,1.25,sstep(-.8,.9,n.y))+k*.35*sstep(.55,.98,n.y*.6+n.z*.5+n.x*.35))
def brs(h=BR):return irn(h,1.2)
def zp(a=.62,b=1.16,nz=.08,f=5):return lambda co,n,t:lerp(a,b,sstep(-.9,.95,n.y*.8+n.z*.25))*(1+nz*noise(V3(co.x*f,co.y*f,co.z*f),2))
I4=Matrix()
def bx(m,s,p,h,R=None,bev=.010,paint=None,zone=None,segs=1,**k):m.box(s,paint or (wd(h) if zone is None else zp()),bevel=bev,segs=segs,M=TR(*p)@(R or I4),zone=zone,**k)
def lit(m,ob,z=253):                       # this part shines by itself: 253 always and in its own colour, 254 as windows and lamps do, by night
    if not hasattr(m,'lit'):m.lit={}
    m.lit[ob.name]=z;return ob
def ro(m,prof,p,h,seg=10,paint=None,R=None,zone=None,angle=40,**k):return m.lathe(prof,seg,paint or (wd(h) if zone is None else zp()),M=TR(*p)@(R or I4),zone=zone,angle=angle,**k)
def cy(m,r0,r1,h,p,col,seg=10,paint=None,R=None,bev=.006,zone=None,**k):       # a peg or drum, standing at p, softened ends
    b=min(bev,h*.3,r1*.6 if r1 else 1);ro(m,[(0,0),(max(0,r0-b),0),(r0,b),(r1,h-b),(max(0,r1-b),h),(0,h)],p,col,seg,paint,R,zone,**k)
def tb(m,P,r,h,seg=7,k=4,paint=None,zone=None,**kw):m.tube(spline([V3(*q) for q in P],k) if len(P)>2 else [V3(*q) for q in P],r,seg,paint or (wd(h) if zone is None else zp()),zone=zone,**{**dict(angle=60),**kw})
def nail(m,p,R=None,r=.013,h=IR):ro(m,[(r,-.004),(r,.003),(r*.55,.008),(0,.009)],p,h,6,irn(h),(R or I4)@RX(math.pi/2))
def turned(m,p,H,r,h,seg=9):                 # a turned leg or post
    P=[(r*.9,0),(r*1.05,.02*H/.7),(r*.70,.10*H),(r*.78,.16*H),(r*1.15,.42*H),(r*1.05,.60*H),(r*.70,.72*H),(r*1.05,.76*H),(r*1.05,H)];ro(m,[(0,0)]+P+[(0,H)],p,h,seg,wd(h))
def flame(m,p,s=1,n=3,seed=1,cols=(0xff8a1e,0xffc93a,0xfff2a8)):      # fire: tongues inside one another; zone 9 = shines
    rn=random.Random(seed)
    for i in range(n):
        a=TAU*i/n+rn.random();r=(.0 if n==1 else .055)*s;H=(.30 if i==0 else .22)*s*(1+.2*rn.random());c=p[0]+r*math.sin(a),p[1],p[2]+r*math.cos(a);tw=rn.uniform(-.05,.05)*s
        for k,(w,h_,col) in enumerate(((.085,1,cols[0]),(.056,.72,cols[1]),(.030,.45,cols[2]))):
            if k and i:continue
            lit(m,ro(m,[(0,0),(w*.62*s,.02*s),(w*s,H*h_*.28),(w*.62*s,H*h_*.62),(0,H*h_)],(c[0],c[1]+.004*k,c[2]+(0.055*s*k if i==0 else 0)),col,7,(lambda co,nn,t,q=col:C(q)),deform=lambda v,a_,H=H,tw=tw:v+V3(tw*(v.y/H)**2*2,0,tw*.6*math.sin(v.y/H*4)),ao=0,zone=None))
def rocky(m,p,s,h,seed=1,seg=8,rows=5,f=2.2,k=.22,flatb=1,paint=None,R=None,zone=None):   # a boulder or a broken block
    rn=V3(seed*1.7,seed*.9,seed*2.3)
    def d(v,a):q=1+k*noise(V3(v.x*f/s[0]*.5,v.y*f/s[1]*.5,v.z*f/s[2]*.5)+rn,1.2);w=V3(v.x*q,v.y*q,v.z*q);return V3(w.x,max(-s[1]*.82,w.y) if flatb else w.y,w.z)
    m.lathe([(math.sin(math.pi*i/rows),-math.cos(math.pi*i/rows)) for i in range(rows+1)],seg,paint or (stn(h) if zone is None else zp(nz=.16,f=3)),deform=lambda v,a:d(V3(v.x*s[0],v.y*s[1],v.z*s[2]),a),M=TR(p[0],p[1]+s[1]*(.8 if flatb else 0),p[2])@(R or I4),angle=28,zone=zone)
def arcp(r,a0,a1,n,c=(0,0),sq=1):return [(c[0]+r*math.sin(lerp(a0,a1,i/n)),c[1]+r*sq*math.cos(lerp(a0,a1,i/n))) for i in range(n+1)]
def leafpaper(m,w,h,M,n=6,col=0xf2e8cc,ink=0x6a5040):      # a written sheet lying flat (or pinned up), few triangles
    m.mesh([V3(a*w/2,0,b*h/2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]+[V3(a*w/2,.003,b*h/2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],[(7,6,5,4),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],flat3(col),M=M,ao=.5)
    for i in range(n):y=lerp(-h*.38,h*.38,i/max(1,n-1));L=w*(.78 if i<n-1 else .42);m.mesh([V3(-w*.39+a*L,.0045,y+b*h*.012) for a,b in((0,-1),(0,1),(1,1),(1,-1))],[(0,1,2,3)],flat3(ink),M=M,ao=0)
flat3=lambda h:(lambda co,n,t:C(h))
def edged(prof,ys,e=.0015):                     # extra rings either side of each painted band, so its edges are sharp
    out=[]
    for a,b in zip(prof,prof[1:]):
        out.append(a);lo,hi=min(a[1],b[1]),max(a[1],b[1]);Q=[y for y in ys if lo+e*2<y<hi-e*2] if hi>lo else []
        if a[1]>b[1]:Q=Q[::-1]
        if a[0]<.02 and b[0]>.02 and abs(a[1]-b[1])<.03:Q=[]
        for y in Q:
            for q in((y-e,y+e) if b[1]>a[1] else (y+e,y-e)):t=(q-a[1])/(b[1]-a[1]);out.append((lerp(a[0],b[0],t),q))
    return out+[prof[-1]]
