# Shared pieces for the small goods: glass, corks, labels, string, paper, leaves.
from pantry import *
W=0xfbf6ea
def rad_at(prof,y):
    for k in range(len(prof)-1):
        a,b=prof[k],prof[k+1]
        if min(a[1],b[1])<=y<=max(a[1],b[1]) and abs(b[1]-a[1])>1e-6: return lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]))
    return prof[-1][0]
def glass(liq,lite,yf,glassc=0xcfe2e4,hi=(.62,.95),y=(0,1),sw=0):
    L,Lt,Gl=C(liq),C(lite),C(glassc)
    def f(co,n,t):
        a=(math.atan2(co.x,co.z)+sw*co.y)
        if co.y<yf: c=lerp(L*.62,L,sstep(0,yf*.8,co.y)); c=lerp(c,Lt,.55*sstep(.2,-.9,math.cos(a-.8))*.6); c=lerp(c,Lt,.9*sstep(yf-.012,yf-.003,co.y))
        else: c=lerp(Gl*.86,Gl,sstep(yf,yf+.05,co.y))
        if hi[0]<a<hi[1]: c=lerp(c,C(0xffffff),.78 if co.y<yf else .6)
        if hi[1]+.13<a<hi[1]+.22: c=lerp(c,C(0xffffff),.45)
        return c
    return f
def cork(m,y,r,h=.026,M=None,col=(0x8a5a30,0xd2a066)):
    m.lathe([(0,y-.004),(r*.9,y-.004),(r*1.0,y+h*.3),(r*1.08,y+h*.8),(r*1.0,y+h),(0,y+h)],12,lambda co,n,t:lerp(C(col[0]),C(col[1]),sstep(y-.004,y+h,co.y))*(1+.25*noise(co,220)),angle=40,M=M)
def waxed(m,y,r,h=.022,col=0xb82a2a,drips=5,M=None):
    A=C(col); m.lathe([(r*1.02,y-.002),(r*1.22,y+.001),(r*1.16,y+h*.55),(r*.95,y+h),(r*.4,y+h*1.12),(0,y+h*1.1)],14,lambda co,n,t:A*lerp(.72,1.18,sstep(y,y+h,co.y)),deform=lambda v,a:v+(V3(0,-.010*max(0,math.sin(a*drips))**2,0) if v.y<y+.004 else V3(0,0,0)),angle=50,M=M)
def ringband(m,prof,y,h,col,seg=20,off=.0022,M=None,n=1):
    A=C(col); r=lambda q:rad_at(prof,q)+off
    m.lathe([(r(y)-off*1.6,y),(r(y+h*.15),y+h*.15),(r(y+h*.85),y+h*.85),(r(y+h)-off*1.6,y+h)],seg,lambda co,nn,t:A*lerp(.72,1.25,.5+.5*nn.y),angle=40,M=M)
def label(m,prof,a0,da,y0,y1,paint,off=.0016,nx=9,ny=6,sag=0):
    P=[]
    for i in range(ny+1):
        y=lerp(y0,y1,i/ny); P.append([V3((rad_at(prof,y)+off)*math.sin(a0+da*(j/nx-.5)),y,(rad_at(prof,y)+off)*math.cos(a0+da*(j/nx-.5))) for j in range(nx+1)])
    V=[p for r in P for p in r]; F=[(i*(nx+1)+j,i*(nx+1)+j+1,(i+1)*(nx+1)+j+1,(i+1)*(nx+1)+j) for i in range(ny) for j in range(nx)]
    ob=m.mesh(V,F,lambda co,n,t:paint((math.atan2(co.x,co.z)-a0)/da*2,(co.y-y0)/(y1-y0)*2-1),angle=180,ao=.3)
    if ob.data.polygons[0].normal.dot(V3(math.sin(a0),0,math.cos(a0)))<0:ob.data.flip_normals()
def disc(m,M,r,paint,n=20,h=.0012,**k): m.lathe([(r,-h),(r,h),(0,h)],n,paint,M=M,angle=30,**k)
def cord(m,prof,y,col=0xe6d2a0,r=.0028,turns=1,off=.001,knot=0,sag=0):
    P=[V3((rad_at(prof,y)+off+r*.6)*math.sin(q),y+(q/TAU)*r*1.9+sag*math.cos(q),(rad_at(prof,y)+off+r*.6)*math.cos(q)) for q in [i*TAU*turns/(20*turns) for i in range(20*turns+1)]]
    m.tube(P,r,6,lambda co,n,t:C(col)*(1.1 if t%2 else .86),angle=60,ao=.6)
    if knot:
        q=P[0]; ball(m,r*1.9,hexc(col),M=Matrix.Translation(q),seg=8,rows=5)
        for s in(-1,1): m.tube(spline([q,q+V3(.010*s,-.012,.004),q+V3(.012*s,-knot,.006)],5),r*.8,5,hexc(col),angle=60)
def tag(m,p,ry=0,w=.030,h=.042,col=0xf0dfb4,mark=None,tilt=.25):
    M=TR(*p)@RY(ry)@RX(-tilt); hh=h
    plate(m,[(-w/2,-hh),(w/2,-hh),(w/2,-hh*.22),(w*.25,0),(-w*.25,0),(-w/2,-hh*.22)],-.0012,.0012,hexc(col),M=M,bevel=.0006)
    if mark: mark(M@TR(0,-hh*.55,.0016))
def heartpts(s,n=22): return [(s*.062*16*math.sin(t)**3,s*.062*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in [TAU*i/n for i in range(n)]]
def starpts(r,k=5,q=.45): return [(r*(1 if i%2==0 else q)*math.sin(math.pi*i/k),r*(1 if i%2==0 else q)*math.cos(math.pi*i/k)) for i in range(2*k)]
def boxm(m,size,M,col,bevel=.002,k=.18,**kw): m.box(size,lambda co,n,t:C(col)*(1+k*n.y+.08*n.z),bevel=bevel,M=M,**kw)
def paper(m,w,h,M=None,col=0xf2e6c6,lines=5,ink=0x6a4a3a,curl=.006,seal=None,seed=1,head=0,edge=.0,fold=False):
    nx,ny=12,16; P=C(col); K=C(ink)
    def z(x,y): return curl*((2*x/w)**2*.6+(2*y/h)**2*.9)+(.006*math.cos(y/h*TAU*1.5) if fold else 0)
    V=[V3(x+edge*.004*noise(V3(x,y,3),60),z(x,y),y) for y in [lerp(-h/2,h/2,i/ny) for i in range(ny+1)] for x in [lerp(-w/2,w/2,j/nx) for j in range(nx+1)]]
    top=lambda co,n,t:P*(1+.06*noise(co,40))*(1 if abs(co.x)<w*.47 and abs(co.z)<h*.47 else .86)
    F=[(i*(nx+1)+j,(i+1)*(nx+1)+j,(i+1)*(nx+1)+j+1,i*(nx+1)+j+1) for i in range(ny) for j in range(nx)]
    n0=len(V); V2=V+[v-V3(0,.0016,0) for v in V]; F2=F+[tuple(n0+i for i in f[::-1]) for f in F]
    E=[(i,i+1) for i in range(nx)]+[(ny*(nx+1)+i+1,ny*(nx+1)+i) for i in range(nx)]+[((i+1)*(nx+1),i*(nx+1)) for i in range(ny)]+[(i*(nx+1)+nx,(i+1)*(nx+1)+nx) for i in range(ny)]
    F2+=[(b,a,a+n0,b+n0) for a,b in E]
    m.mesh(V2,F2,top,M=M,angle=30)
    rnd=random.Random(seed)
    for i in range(lines):
        y=lerp(-h*.36,h*(.36 if not seal else .20),i/max(1,lines-1)); x0=-w*.40; x1=w*(.40 if i<lines-1 else .1+.2*rnd.random()); x=x0
        while x<x1-.004:
            l=min(x1-x,w*(.08+.16*rnd.random())); pts=[(x+l*q/3) for q in range(4)]; th=.0016 if not(head and i==0) else .0034
            m.mesh([V3(px,z(px,y)+.0007,y+s*th) for px in pts for s in(-1,1)],[(2*q,2*q+1,2*q+3,2*q+2) for q in range(3)],hexc(ink),M=M,angle=180,ao=0); x+=l+w*.035
    if seal: disc(m,(M or Matrix())@TR(w*.24,z(w*.24,h*.34)+.002,h*.34),.013,lambda co,n,t:C(seal)*lerp(.8,1.2,.5+.5*n.y),h=.0026)
def flower(m,M,n,L,Wd,col,mid,lift=.3,tip=None,core=.010,rows=1):
    for k in range(rows):
        for j in range(n):
            a=TAU*(j+.5*k)/n; leafy2(m,M@RY(a)@RX(-lift-.45*k),L*(1-.22*k),Wd,col,tip or col)
    ball(m,core,mixp(mid,mid+0x101008 if mid<0xefeff0 else mid,220),M=M@TR(0,core*.35,0),seg=10,rows=6,sq=(1,.65,1))
def leafy2(m,M,L,Wd,a,b,cup=.25,n=6):
    R=[]
    for i in range(n):
        u=i/(n-1);w=Wd*math.sin(math.pi*min(1,.10+u**.8*.9))**.8+.0003;R.append([V3(-w,cup*w,L*u),V3(0,-cup*w*.6,L*u),V3(w,cup*w,L*u),V3(0,-cup*w*.6-.0012,L*u)])
    m.loft(R,lambda co,nn,t:lerp(C(a),C(b),.5+.5*nn.y)*(1.08 if t in(0,1) else .82),M=M,angle=50,ao=.5)
def stem(m,P,r,a=0x4c6e2a,b=0x86a94a,seg=7,k=5): m.tube(spline(P,k),lambda u:r*(1-.35*u),seg,lambda co,n,t:lerp(C(a),C(b),.5+.5*n.y),angle=70,ao=.5)
