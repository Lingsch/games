# suitx.py: more shared pieces for the big wardrobe
from a_cloak import *
def Sx(th,y,r): return V3(math.sin(th)*r*1.10,y,math.cos(th)*r*.92)
H_TAS=h_skirt(cl=0,leg=.6)
def panel(m,a0,a1,y0,y1,r0,r1,paint,edge=None,n=5,rows=4,t=.008,tip=0,er=.0045,hang=None,bow=0,rag=0,seed=1,taper=0,**k):
    """a flap below the belt between two angles; tip: how much farther the middle hangs; rag: torn hem"""
    H=hang or H_TAS;R_=random.Random(seed);cut=[R_.random()*rag for _ in range(n+1)]
    def P(u,v,o=0): c=(a0+a1)/2;w=(a1-a0)*(1-taper*v);th=c+(u-.5)*w;yb=y1-tip*(1-abs(2*u-1))+cut[int(round(u*n))];y=lerp(y0,yb,v);r=lerp(r0,r1,v)+o+bow*math.sin(pi*u);return Sx(th,y,r)
    us=[j/n for j in range(n+1)];vs=[i/rows for i in range(rows+1)]
    m.loft([[P(u,v) for u in us]+[P(u,v,-t) for u in us[::-1]] for v in vs],paint,caps=True,hang=H,**{**dict(angle=32),**k})
    if edge:m.tube([P(0,v) for v in vs]+[P(u,1) for u in us[1:]]+[P(1,v) for v in vs[::-1][1:]],er,5,edge,hang=H,angle=60)
    return P
def pteruges(m,y0,y1,n,r0,r1,paint,metal=None,gap=.14,a0=0,tip=.012,hang=None,rows=3,t=.006,dot=.80):
    for i in range(n):
        c=a0+TAU*i/n;w=TAU/n*(1-gap)/2;P=panel(m,c-w,c+w,y0,y1,r0,r1,paint,None,n=2,rows=rows,t=t,tip=tip,hang=hang)
        if metal:stud(m,frame(P(.5,dot,.001),V3(math.sin(c),0,math.cos(c)))@RX(pi/2),.0085,zone=None,paint=metal,seg=6,hang=hang or H_TAS)
def sleeveflaps(m,n,v0,v1,d,paint,metal=None):          # leather strips round the top of the arm
    for s in LR:
        b='arm'+s
        for i in range(n):
            c=TAU*i/n;w=TAU/n*.43;R=[[L_(b,a,v,d+dd) for a in(c-w,c,c+w)]+[L_(b,a,v,d+dd-.006) for a in(c+w,c,c-w)] for v,dd in((v0,0),((v0+v1)/2,.004),(v1,.010))];m.loft(R,paint,hang=h_limb(b),angle=32)
            if metal:stud(m,onL(b,c,v1-.08,d+.009)@RX(pi/2),.0062,zone=None,paint=metal,seg=6,hang=h_limb(b))
def lamT(m,y1,y0,rows,n,d,paint,lace=None,a0=0,a1=TAU,over=1.12,lift_=.006):
    """rows of upright plates laced together"""
    part=a1-a0<6.2
    for r in range(rows):
        yt=lerp(y1,y0,r/rows);yb=yt-(y1-y0)/rows*over;N=n+1 if part else n
        for j in range(0,1):
            R=[]
            for y,dd in((yt,-.002),(yt-.004,lift_*.6),((yt+yb)/2,lift_),(yb+.004,lift_*1.5),(yb,lift_*1.2),(yb+.002,-.001)):R.append([T_(a0+(a1-a0)*(q/2)/n,y,(d(y) if callable(d) else d)+dd-(.0035 if q%2==0 else 0)) for q in range(2*n+(1 if part else 0))])
            m.loft(R,lambda co,nn,t,r=r:paint(co,nn,t//2+r*3),caps=False,closed=not part,angle=22,orient='T')
        if lace:
            for q in range(n):
                t=a0+(a1-a0)*(q+.5)/n;yy=lerp(yt,yb,.30);m.tube([T_(t,yy+.010,(d(yy) if callable(d) else d)+lift_+.0015),T_(t,yy-.012,(d(yy) if callable(d) else d)+lift_*1.2+.002)],.0042,4,lace,angle=40,ao=.3)
def lamS(m,a0,a1,y1,y0,rows,n,r0,r1,paint,lace=None,hang=None,lift_=.006):
    H=hang or H_TAS
    for r in range(rows):
        yt=lerp(y1,y0,r/rows);yb=yt-(y1-y0)/rows*1.12;R=[]
        for y,dd in((yt,-.002),(yt-.004,lift_*.6),((yt+yb)/2,lift_),(yb+.004,lift_*1.5),(yb,lift_*1.1),(yb+.002,-.003)):rr=lerp(r0,r1,(y1-y)/(y1-y0))+dd;R.append([Sx(lerp(a0,a1,q/(2*n)),y,rr-(.0035 if q%2==0 else 0)) for q in range(2*n+1)])
        m.loft(R,lambda co,nn,t,r=r:paint(co,nn,t//2+r*3),caps=False,closed=False,hang=H,angle=22,orient='T')
        if lace:
            for q in range(n):t=lerp(a0,a1,(q+.5)/n);yy=lerp(yt,yb,.3);rr=lerp(r0,r1,(y1-yy)/(y1-y0))+lift_+.0015;m.tube([Sx(t,yy+.010,rr),Sx(t,yy-.012,rr+.001)],.0042,4,lace,angle=40,ao=.3,hang=H)
def mailtrunk(m,y1=1.075,y0=.76,d=.012,a=0x4e5a66,b=0x74828e,rows=12,n=40,a0=None,a1=None):
    trunk(m,[(lerp(y1,y0,i/rows),(lambda t,i=i:d+(.0022 if i%2 else -.0012))) for i in range(rows+1)],mailp(a,b),n=n,a0=a0,a1=a1,angle=16)
def onA(s,x,y,z): g=sg(s);A=AT['arm'+s];return A+V3(g*x,y,z)          # a place by the shoulder, x outward
H_SH_=lambda s:(lambda co:(2,'arm'+s,'spine',.45,0))
def spike(m,M,r,h,paint,seg=8,bend=0,hang=None,ao=.4):
    R=[[M@V3(math.cos(TAU*j/seg)*r*q+bend*u*u,h*u,math.sin(TAU*j/seg)*r*q) for j in range(seg)] for u,q in((0,1),(.25,.82),(.55,.52),(.82,.22),(1,.03))];m.loft(R,paint,hang=hang,angle=40,ao=ao) if hang else m.loft(R,paint,angle=40,ao=ao)
def spiral(m,M,R0,turns,r0,paint,seg=8,n=30,k=.72,**kw):          # an ammonite
    P=[];
    for i in range(n+1):u=i/n;a=TAU*turns*u;q=R0*(k**(turns*u*1.35));P.append(M@V3(math.cos(a)*q,math.sin(a)*q,.004*u))
    m.tube(P,lambda u:r0*(k**(turns*u*1.35)),seg,paint,angle=40,**kw)
def tubeT(m,f,n,r,paint,seg=7,**k): m.tube([f(i/n) for i in range(n+1)],r,seg,paint,**{**dict(angle=60),**k})
def sash(m,y,h,d,p,n=28,wav=.004,knot=None,tails=0,side=1,ends=None):          # a wound cloth belt, tied at one hip
    trunk(m,[(y+h/2,d-.006),(y+h/2-.004,lambda t:d+wav*math.sin(t*5)),(y+h*.18,lambda t:d-.003+wav*math.sin(t*4+1)),(y,lambda t:d+.002+wav*math.sin(t*6+2)),(y-h*.2,lambda t:d-.002+wav*math.sin(t*5)),(y-h/2+.004,lambda t:d+wav*math.sin(t*4+2)),(y-h/2,d-.006)],p,n=n,angle=40)
    if knot:
        M=onT(knot,y,d+.008);ball(m,.022,p,M=M@Matrix.Diagonal((1.2,1,.8,1)),seg=9,rows=6)
        for q,L in((-.012,tails),(.012,tails*.82)):
            if L:P=[M@V3(q,-.004,.004),M@V3(q*1.8,-L*.35,.010),M@V3(q*2.2,-L*.7,.012),M@V3(q*2.0,-L,.012)];ribbon(m,P,lambda u:lerp(.012,.021,u),ends or 0x8a3a2a,hang=h_skirt(cl=.25,leg=.35))
def starp(m,M,r,p,n=5,q=.45,z0=0,z1=.006,**k): slab(m,star(n,r,q),z0,z1,p,M=M,bevel=.0012,**k)
def crescent(R,w,n=12,a=2.3):          # outline of a moon, horns up
    O=[(R*math.sin(t),-R*math.cos(t)) for t in[lerp(-a,a,i/n) for i in range(n+1)]];I=[(R*(1-w)*math.sin(t)*1.0,-R*(1-w*1.75)*math.cos(t)+R*w*.70) for t in[lerp(a*.985,-a*.985,i/n) for i in range(n+1)]];return O+I

def under(m,p,d=.010,y1=1.075,y0=.78,n=24,**k): trunk(m,[(lerp(y1,y0,i/8),d) for i in range(9)],p,n=n,**k)
def coat(m,p,sl=None,d=.014,sd=.012,neck=.096,ny=1.140,sk=(.78,.52,.176,.230),wav=.03,fold=9,cuffv=.92,li=None,n=30,skh=None,sleeves=True,bell=0,top=1.075):
    """a plain garment to build on: body, skirt, full sleeves"""
    under(m,p,d,n=n,y1=top);yoke(m,top,d,p,neck=neck,ny=ny,n=n);sl=sl or p
    if sk:y1,y0,r0,r1=sk;H=skh or h_skirt(cl=.25,leg=.55);skirt(m,[(y1,r0-.004)]+[(lerp(y1,y0,u),lerp(r0,r1,u**.9)) for u in(.12,.4,.7,1)]+[(y0+.002,r1-.010)],p,n=n,wav=wav,fold=fold,hang=H)
    if sleeves:both2(lambda s,g:(sleeve(m,s,[(0,sd+.002),(.35,sd+.004),(.75,sd+.003),(1.0,sd+.002)],sl),limb(m,'fore'+s,[(-.06,sd+.004),(.3,sd+.003+bell*.3),(cuffv-.02,sd-.002+bell),(cuffv,sd-.010+bell)],sl,n=12)));m.hide=hides(H_CH,H_AR,[['fore',-9,cuffv-.06]])
    else:m.hide=hides(H_CH)
def bandS(m,y,r,h,p,n=30,wav=0,fold=9,yr=None,t=.004,**k): skirt(m,[(y+h/2,r-.004),(y+h/2-.002,r+t),(y-h/2+.002,r+t+.001),(y-h/2,r-.004)],p,n=n,wav=wav,fold=fold,yr=yr,**k)
def strapT(m,th0,th1,p,d=.030,w=.020,h=0x5a3a24,buck=None,y0=1.05,y1=.80,n=9):          # a strap across the chest, front or back
    P=[T_(lerp(th0,th1,i/n),lerp(y0,y1,i/n),d) for i in range(n+1)];ribbon(m,P,w,h,t=.004)
    if buck:M=onT(lerp(th0,th1,.55),lerp(y0,y1,.55),d+.006,roll=.8);m.box((.034,.030,.006),buck,bevel=.002,segs=1,M=M)
def starsS(m,L,r,p,fr=None,**k):
    for t,y,rr in L:starp(m,frame(Sx(t,y,rr),V3(math.sin(t),.1,math.cos(t))),r,p,hang=h_skirt(cl=.35,leg=.5),**k)
