# The houses of the Far Lands (Build 16.39): one for each of the twenty-four lands, front to +z, as wide as the plain ones (4.4 m),
# with the door where it was. Zone 0 takes the colour of the wall, zone 1 of the roof. From js/farland.js (hut) and js/regional.js.
from p_dun import *
import p_kit as PK
lit=lambda m,ob:PK.lit(m,ob,254)       # windows and lamps: lit by night
glo=lambda m,ob:PK.lit(m,ob,253)       # fire, lava, moons: always, in their own colour
W=4.4;H=2.9;D=W*.8;GOLD=0xe7a33e;NIGHT=0x272236;IVO=0xffedc1
def lamp(m,p,c0=0xffb84a,c1=0xfff2b8,s=1,cage=IR):
    ro(m,[(.05*s,0),(.10*s,.02*s),(.10*s,.04*s),(0,.04*s)],(p[0],p[1]-.02*s,p[2]),cage,6,irn(cage));lit(m,ro(m,[(0,0),(.075*s,0),(.095*s,.10*s),(.075*s,.20*s),(0,.20*s)],p,c0,6,lambda co,n,t:lerp(C(c1),C(c0),sstep(.02,.11,abs(co.y-p[1]-.10*s)))));ro(m,[(.12*s,.20*s),(.11*s,.23*s),(.03*s,.30*s),(0,.34*s)],p,cage,6,irn(cage))
def win(m,M,w,h,fr=DK,glow=0,shut=None,bars=1,arch=0,g0=0xffce78,g1=0xfff0b8):      # a window on a wall: M puts its middle on the wall face, +z out
    pts=[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2)]+([(w/2*math.cos(a),h/2+w*.42*math.sin(a)) for a in(.5,1.0,math.pi/2,2.14,2.64)] if arch else [])+[(-w/2,h/2)]
    ob=plate(m,pts,.0,.012,(lambda co,n,t:lerp(C(g1),C(g0),.4)) if glow else (lambda co,n,t:C(0x3a4a66)),M=M,bevel=0,ao=0)
    if glow:lit(m,m.parts[-1][0])
    f=.07
    for s in(-1,1):m.box((f,h+f*(1 if arch else 2),.09),wd(fr),bevel=.008,segs=1,M=M@TR(s*(w/2+f/2),0,.03))
    m.box((w+f*2.8,f*1.2,.15),wd(fr),bevel=.010,segs=1,M=M@TR(0,-h/2-f*.6,.05))
    if not arch:m.box((w+f*2.6,f*1.1,.12),wd(fr),bevel=.008,segs=1,M=M@TR(0,h/2+f*.5,.04))
    else:m.tube([M@V3((w/2+f/2)*math.cos(a),h/2+(w*.42+f/2)*math.sin(a),.03) for a in [math.pi*i/8 for i in range(9)]],f*.55,5,wd(fr),angle=60)
    if bars:m.box((.028,h,.03),wd(fr),bevel=0,M=M@TR(0,0,.02));m.box((w,.028,.03),wd(fr),bevel=0,M=M@TR(0,0,.02))
    if shut is not None:
        for s in(-1,1):m.box((w*.46,h+.04,.035),wd(shut),bevel=.006,segs=1,M=M@TR(s*(w*.5+f+w*.24),0,.045));[m.box((w*.36,.024,.012),wd(hx(shut,.8)),bevel=0,M=M@TR(s*(w*.5+f+w*.24),yy,.068)) for yy in(-h*.3,-h*.1,h*.1,h*.3)]
def dor(m,z,h=1.8,w=1.0,c=0x6a4426,fr=DK,arch=0,y=0,x=0,R=None):
    M=(R or I4)@TR(x,y,z);n=5
    for i in range(n):
        x0=-w/2+w/n*i+.004;x1=x0+w/n-.008;t=lambda q:h+(math.sqrt(max(0,(w/2)**2-q*q)) if arch else 0);plate(m,[(x0,.0),(x1,.0),(x1,t(x1)-.01),((x0+x1)/2,t((x0+x1)/2)-.01),(x0,t(x0)-.01)] if arch else [(x0,0),(x1,0),(x1,h),(x0,h)],-.03,.035,wd(vr(c,.08)),M=M,bevel=.004)
    for yy in(h*.20,h*.78):m.box((w*.94,.075,.018),irn(),bevel=.004,segs=1,M=M@TR(0,yy,.045))
    ball(m,.036,brs(),M=M@TR(w*.32,h*.50,.065),seg=7,rows=5)
    if fr is None:return
    for s in(-1,1):m.box((.12,h+.02,.14),wd(fr),bevel=.012,segs=1,M=M@TR(s*(w/2+.055),h/2,.02))
    if arch:m.tube([M@V3((w/2+.055)*math.cos(a),h+(w/2+.055)*math.sin(a),.02) for a in [math.pi*i/10 for i in range(11)]],.065,6,wd(fr),angle=60)
    else:m.box((w+.36,.14,.18),wd(fr),bevel=.014,segs=1,M=M@TR(0,h+.07,.02))
def slope(m,W_,D_,y0,rise,rows,cols,zone=1,c=None,th=.06,lift=.05,jit=.03,curve=0,over=.0,step=1):      # two slopes of overlapping tiles, ridge along z
    L=math.hypot(W_/2,rise);P0=zp(.60,1.14,.06);rn=random.Random(rows*31+cols)
    for s in(-1,1):
        f=lambda t:(s*(W_/2)*(1-t),y0+rise*t-curve*math.sin(math.pi*t)*rise)
        for r in range(rows):
            t0=r/rows;t1=min(1.0,(r+1)/rows+.35/rows);(xa,ya),(xb,yb)=f(t0),f(t1);nx,ny=s*rise/L,(W_/2)/L
            for k in range(cols):
                z0=-D_/2+D_*k/cols+(.5*D_/cols if r%2 and step else 0);z1=z0+D_/cols-.018;z0=max(z0,-D_/2);z1=min(z1,D_/2)
                if z1-z0<.05:continue
                q=rn.uniform(.88,1.10);a=lift+rn.uniform(0,jit);V=[V3(xa+nx*(a+th),ya+ny*(a+th),z) for z in(z0,z1)]+[V3(xb+nx*(.012+th*.4),yb+ny*(.012+th*.4),z) for z in(z1,z0)]+[V3(xa+nx*a,ya+ny*a,z) for z in(z0,z1)]
                F=[(0,1,2,3),(4,5,1,0),(0,3,4),(1,5,2)];pt=(lambda co,n,t,q=q:P0(co,n,t)*q) if zone is not None else wd(hx(c,q));m.mesh(V,F,pt,zone=zone,angle=30)
        for dy,F in((0,(0,1,2,3)),(-.03,(3,2,1,0))):m.mesh([V3(f(0)[0],f(0)[1]+dy,z) for z in(-D_/2,D_/2)]+[V3(f(1)[0],f(1)[1]+dy,z) for z in(D_/2,-D_/2)],[F],zp(.34,.60,0) if zone is not None else wd(hx(c,.55)),zone=zone,angle=30)
def back(m,z,xs,y,w,h,fr,glow=0,shut=None,bars=1,arch=0,**k):[win(m,RY(math.pi)@TR(x,y,z),w,h,fr,glow,shut,bars,arch,**k) for x in xs]      # the windows behind
def gwall(m,W_,z,y0,rise,zone=0,c=None):       # the triangle under the ridge, front or back
    s=1 if z>0 else -1;plate(m,[(-W_/2,y0),(W_/2,y0),(0,y0+rise)],-.05,.05,zp() if zone is not None else wd(c),zone=zone,M=TR(0,0,z),bevel=0)
def logs(m,W_,D_,y0,h,c,r=.13,cols=None):      # walls of round logs, crossed at the corners
    n=max(2,round(h/(r*1.85)))
    for i in range(n):
        y=y0+r+(h-2*r)*i/max(1,n-1);cc=vr(c,.10)
        for s in(-1,1):
            tb(m,[(-W_/2-.18,y,s*D_/2),(W_/2+.18,y,s*D_/2)],r,cc,8,1,None);tb(m,[(s*W_/2,y+r*.5 if i<n-1 else y,-D_/2-.18),(s*W_/2,y+r*.5 if i<n-1 else y,D_/2+.18)],r,vr(c,.10),8,1)
def base_(m,W_,D_,h=.22,c=0x8a8a92):
    n=max(3,round(W_/.8));k=max(3,round(D_/.8))
    for i in range(n):
        for s in(-1,1):cc=vr(c,.10);bx(m,(W_/n-.02,h,.22),(-W_/2+W_/n*(i+.5),h/2,s*(D_/2+.02)),cc,paint=stn(cc),bev=.025)
    for i in range(k):
        for s in(-1,1):cc=vr(c,.10);bx(m,(.22,h,D_/k-.02),(s*(W_/2+.02),h/2,-D_/2+D_/k*(i+.5)),cc,paint=stn(cc),bev=.025)
def core(m,W_,D_,y0,h,zone=0,c=None,bev=.05,paint=None):m.box((W_,h,D_),paint or (zp(.62,1.10,.06,2) if zone is not None else wd(c)),bevel=bev,segs=1,M=TR(0,y0+h/2,0),zone=zone)
def chim(m,x,z,y0,y1,c=0x8a5a48,w=.46):
    n=round((y1-y0)/.24)
    for i in range(n):cc=vr(c,.10);bx(m,(w+(.04 if i%2 else 0),.225,w+(0 if i%2 else .04)),(x,y0+.24*(i+.5),z),cc,paint=stn(cc),bev=.018)
    bx(m,(w+.16,.10,w+.16),(x,y1+.05,z),hx(c,.8),paint=stn(hx(c,.8)),bev=.02);ro(m,[(.12,0),(.14,.02),(.11,.22),(.08,.22)],(x,y1+.10,z),0xb8623a,8,None,caps=False)
def h_frost():
    m=M_('h_frost');w,d,h=W*1.3,W*.7,H*.62;base_(m,w,d,.20,0x7a7e88);logs(m,w-.1,d-.1,.10,h,0x7a5236)
    y0=h;rise=1.95
    for z in(-d/2,d/2):plate(m,[(-w/2,y0),(w/2,y0),(0,y0+rise)],-.05,.05,wd(0x6a462c),M=TR(0,0,z),bevel=0);[m.box((.24,rise*(1-abs(i)/4)-.10,.03),wd(vr(0x7a5236,.1)),bevel=0,M=TR(i*w/8.4,y0+rise*(1-abs(i)/4)/2,z+(.06 if z>0 else -.06))) for i in range(-3,4)]
    slope(m,w+.7,d+.9,y0-.14,rise+.42,5,6,None,0x5a4634)
    P=lambda co,n,t:C(0xf4faff)*lerp(.70,1.05,sstep(-.6,.8,n.y))
    for s in(-1,1):       # snow lying on it
        R=[]
        for i in range(9):
            z=-d/2-.50+(d+1.0)*i/8;e=.10+.06*math.sin(i*2.1+s);R.append([V3(s*(w/2+.35)*(1-t)*(1.0)+s*.20*(1),y0-.14+(rise+.42)*t+.20+q,z) for t,q in((.02+e*.4,.0),(.10+e*.3,.16),(.5,.20),(1.0,.18))]+[V3(s*(w/2+.35)*(1-t)+s*.02,y0-.14+(rise+.42)*t+.06,z) for t in(1.0,.5,.02+e*.4)])
        m.loft(R,P,angle=60)
    for z in(-1,1):                                               # crossed gable beams with beast heads
        for s in(-1,1):tb(m,[(s*(w/2+.42),y0-.24,z*(d/2+.46)),(s*.05,y0+rise+.36,z*(d/2+.46)),(-s*.42,y0+rise+.92,z*(d/2+.52)),(-s*.74,y0+rise+1.02,z*(d/2+.60))],lambda u:.085+.03*(u>.92),0x5a3a26,7,3)
    dor(m,d/2+.12,1.66,.96,0x7a4a2a,0x4a3020);bx(m,(1.5,.10,.7),(0,y0+.12,d/2+.40),DK,RX(.16));tb(m,[(-.66,0,d/2+.64),(-.66,y0+.08,d/2+.64)],.06,DK,7,1);tb(m,[(.66,0,d/2+.64),(.66,y0+.08,d/2+.64)],.06,DK,7,1)
    for s in(-1,1):win(m,TR(s*1.75,1.02,d/2+.12),.50,.46,DK,1);ro(m,[(.30,-.02),(.31,.02),(.10,.07),(0,.09)],(s*1.02,1.42,d/2+.14),[0x9a2f2a,0x2f5a7a][s>0],14,lambda co,n,t,s=s:C([0xb8382e,0x2f6a92][s>0])*lerp(.7,1.12,sstep(-.6,.9,n.y+n.z)) if math.hypot(co.x-s*1.02,co.y-1.42)>.12 else irn()(co,n,t),RX(math.pi/2))
    back(m,d/2+.12,(-1.75,0,1.75),1.02,.50,.46,DK,1);[ro(m,[(0,-.42),(.13,-.42),(.14,.42),(0,.42)],(-1.0+.29*i,.16+.25*r,-d/2-.42),vr(0x8a6038,.12),8,None,RX(math.pi/2)) for r in range(3) for i in range(5-r)];chim(m,1.2,-.5,2.6,4.4,0x7a7e88,.42);return m
def h_storm():
    m=M_('h_storm');L=W*1.4;R=W*.42;n=9;ys=.86
    def hull(u,a):e=1-.62*abs(u)**3.2;return V3(u*L/2*(1+.05*math.cos(a)),max(0,R*1.12*math.cos(a)*(e*.92+.08)),R*ys*1.02*math.sin(a)*e)
    A=[-1.62,-1.25,-.9,-.55,-.22,.22,.55,.9,1.25,1.62]
    for i in range(len(A)-1):
        c=vr(0x7a5a40,.13);a0,a1=A[i],A[i+1]
        m.loft([[hull(u,a0+.015),hull(u,a1-.015),hull(u,a1-.015)*.955,hull(u,a0+.015)*.955] for u in [-1+2*k/n for k in range(n+1)]],wd(c),angle=30)
    m.tube([hull(u,0)+V3(0,.10,0) for u in [-1.02+2.04*k/12 for k in range(13)]],.11,7,wd(0x4a3220),angle=60)
    for s in(-1,1):tb(m,[(s*L/2*.96,.10,0),(s*(L/2+.10),1.05,0),(s*(L/2+.36),2.1,0),(s*(L/2+.22),2.55,0)],.10,0x4a3220,7,4);ro(m,[(.16,0),(.20,.04),(.12,.14),(0,.18)],(s*(L/2+.20),2.58,0),GOLD,8,brs())
    for u in(-.62,.62):
        for q in(1,):m.tube([hull(u,a)*1.03 for a in [lerp(-1.6,1.6,k/10) for k in range(11)]],.055,6,wd(0x4a3220),angle=60)
    dz=R*ys*.98;bx(m,(1.55,2.02,.70),(0,1.0,dz-.20),0x7a5a40,bev=.02);dor(m,dz+.17,1.56,.92,0x3f6a72,0x4a3220,1)
    for s in(-1,1):m.loft([[V3(s*x,y+yy,dz+z) for yy in(0,.07)] for x,y,z in((0,2.50,.34),(.95,1.92,.34))]+[],wd(0x4a3220),closed=False,caps=False,angle=20) if 0 else bx(m,(1.16,.08,.98),(s*.47,2.24,dz-.10),0x5a3f2a,RZ(-s*.52),bev=.012)
    for s in(-1,1):
        p=hull(s*.36,1.12)*1.02;M=TR(*p)@RX(-.42);m.lathe([(.21,-.03),(.25,.0),(.25,.05),(.20,.07),(.19,.03)],14,brs(),M=M@RX(math.pi/2),angle=40,caps=False);lit(m,m.lathe([(.20,.03),(0,.032)],12,lambda co,n,t:C(0xffe09a),M=M@RX(math.pi/2),ao=0))
    lamp(m,(.98,1.72,dz+.26),s=1.2);tb(m,[(.98,2.10,dz+.02),(.98,2.12,dz+.26),(.98,2.06,dz+.26)],.018,IR,5,2,irn());ro(m,[(.14,0),(.14,1.0),(.20,1.04),(.20,1.14),(.13,1.16),(0,1.16)],(-1.45,1.55,-.30),0x3a4048,9,irn())
    coil(m,(-1.35,0,dz+.42),.26,3) if 'coil' in globals() else None
    for i,(x,z) in enumerate(((1.55,dz+.35),(1.95,dz+.12))):ro(m,[(0,0),(.17,0),(.21,.2),(.20,.36),(.17,.52),(0,.52)],(x,0,z),0x8a6038,10)
    return m
def stilt_(m,wood,thatch,moss,shut,glow):
    w,d=W,W*.8;f=1.6;h=H*.80
    for a in(-1,0,1):
        for b in(-1,1):tb(m,[(a*w*.42,-.6,b*d*.42),(a*w*.41,.8,b*d*.41),(a*w*.40,f+.05,b*d*.40)],.105,wood,8,2)
    for s in(-1,1):tb(m,[(-w*.42,.35,s*d*.42),(0,1.30,s*d*.42)],.05,wood,6,1);tb(m,[(w*.42,.35,s*d*.42),(0,1.30,s*d*.42)],.05,wood,6,1)
    for i in range(9):bx(m,(w*1.12/9-.012,.07,d*1.30),(-w*.56+w*1.12/9*(i+.5),f,.24),vr(LTW,.12),bev=0)
    core(m,w*.90,d*.82,f+.03,h,0,bev=.03)
    for x in(-1,-.33,.33,1):bx(m,(.10,h,.10),(x*w*.45,f+h/2,d*.41),wood,bev=.01);bx(m,(.10,h,.10),(x*w*.45,f+h/2,-d*.41),wood,bev=.01)
    for y in(f+.10,f+h-.06):
        for s in(-1,1):bx(m,(w*.94,.10,.08),(0,y,s*d*.415),wood,bev=.008);bx(m,(.08,.10,d*.86),(s*w*.455,y,0),wood,bev=.008)
    dor(m,d*.41+.04,1.62,.88,0x6a4a30,wood,y=f+.03)
    for s in(-1,1):win(m,TR(s*w*.31,f+1.18,d*.41+.02),.52,.56,wood,glow,shut);win(m,RY(s*math.pi/2)@TR(0,f+1.18,w*.45+.02),.60,.56,wood,glow,shut)
    back(m,d*.41+.02,(-w*.26,w*.26),f+1.18,.60,.56,wood,glow,shut)
    # a hipped roof of palm or reed, in shaggy courses
    y0=f+h-.10;n=4
    for r in range(n):
        t0,t1=r/n,(r+1)/n;a0=(w*.74)*(1-t0*.86);a1=(w*.74)*(1-t1*.86)-.13;b0=(d*.80)*(1-t0*.90);b1=(d*.80)*(1-t1*.90)-.13*(r<n-1);ya=y0+1.75*t0;yb=y0+1.75*t1+.04;k=40;R0=[];R1=[];R2=[]
        for i in range(k):
            a=TAU*i/k;cx=math.copysign(abs(math.cos(a))**.42,math.cos(a));cz=math.copysign(abs(math.sin(a))**.42,math.sin(a));j=-.10*(i%2)-.04*math.sin(i*2.3+r);R0.append(V3(cx*a0,ya+j,cz*b0));R1.append(V3(cx*a1,yb,cz*b1));R2.append(V3(cx*(a0-.16),ya+.06,cz*(b0-.16)))
        cc=C(vr(thatch,.05));m.loft([R2,R0,R1],lambda co,nn,t,cc=cc:cc*lerp(.60,1.14,sstep(-.6,.85,nn.y))*(1.06 if t%2 else .90)*(1+.10*noise(co,6)),caps=False,angle=34)
    tb(m,[(-.55,y0+1.80,0),(.55,y0+1.80,0)],.13,hx(thatch,.8),7,1)
    if moss:
        for x,z,s in((-1.2,.9,.42),(1.0,-.7,.36),(.7,1.1,.28)):m.lathe([(0,-.03),(1,-.02),(.8,.10),(0,.16)],10,lambda co,n,t:C(moss)*lerp(.7,1.15,sstep(-.2,1,n.y)),M=TR(x,y0+.62,z)@RX(.72 if z>0 else -.72)@Matrix.Scale(s,4),angle=60)
    for i in range(6):bx(m,(.86,.05,.17),(0,.18+.25*i,d*.41+.72+.34*(5-i)/1.6),vr(LTW,.1),bev=.006)       # steps up to the door
    for s in(-1,1):tb(m,[(s*.46,.02,d*.41+1.96),(s*.46,f+.02,d*.41+.62)],.045,wood,6,1);tb(m,[(s*.52,f,d*.41+.60),(s*.52,f+.80,d*.41+.60)],.04,wood,6,1);tb(m,[(s*.52,f+.78,d*.41+.60),(s*w*.52,f+.78,d*.41+.60)],.030,wood,6,1);tb(m,[(s*w*.52,f,d*.41+.60),(s*w*.52,f+.80,d*.41+.60)],.04,wood,6,1)
def h_isles():
    m=M_('h_isles');stilt_(m,0x7a5232,0xd0b05a,0,0x2f7fa8,0)
    for x,c in((-1.75,0xf08a6a),(1.80,0xf4e8d0)):m.loft([[V3(x+.17*q*math.sin(a),1.36+.17*q*math.cos(a),D*.41+.70+.05*(1-q)+.012*math.cos(a*9)*q) for q in(.1,.6,1)] for a in [lerp(-1.25,1.25,i/10) for i in range(11)]],lambda co,n,t,c=c:C(c)*lerp(.7,1.1,sstep(-.4,.9,n.y+n.z)),closed=False,caps=False,angle=50)
    for i in range(7):x=-1.9+.633*i;tb(m,[(x,2.42,D*.41+.60),(x+.02,2.12-.05*(i%2),D*.41+.60)],.010,CRM,4,1);ball(m,.045,flat3([0xf08a6a,0xf4e8d0,0x2f9aa8][i%3]),M=TR(x+.02,2.08-.05*(i%2),D*.41+.60),seg=7,rows=4)
    return m
def h_fen():
    m=M_('h_fen');stilt_(m,0x4a3a2c,0x8a8246,0x5a7a3a,0x4e5a34,1);lamp(m,(-.86,2.92,D*.41+.62),0xffa83a,0xffe89a,1.4);tb(m,[(-.86,3.62,D*.41+.20),(-.86,3.58,D*.41+.62),(-.86,3.40,D*.41+.62)],.020,IR,5,2,irn())
    for i in range(4):x=.4+.42*i;tb(m,[(x,3.60,D*.41+.52),(x,3.22,D*.41+.52)],.008,CRM,4,1);[leafy2(m,TR(x,3.24,D*.41+.52)@RY(q)@RX(1.5),.26,.05,0x6a7a3a,0xa8a858,n=4) for q in(0,2.1,4.2)]
    return m
def h_plains():
    m=M_('h_plains');R=W*.5;h=H*.70;F=lambda co,n,t:C(0xf0e8d2)*lerp(.68,1.08,sstep(-.7,.9,n.y+n.z*.4))*(1+.05*noise(co,4));k=32;dm=lambda v,a:V3(v.x*(1-.012*(round(a/TAU*k)%2)),v.y,v.z*(1-.012*(round(a/TAU*k)%2)))
    m.lathe([(R*1.03,0),(R*1.05,.05),(R*1.02,h*.5),(R*1.0,h)],k,F,deform=dm,angle=50,caps=False)
    m.lathe([(R*1.10,h-.10),(R*1.08,h+.06),(R*.72,h+.72),(R*.36,h+1.24),(R*.17,h+1.44)],k,zp(.62,1.14,.05),deform=dm,zone=1,angle=50,caps=False);m.lathe([(R*1.03,h-.02),(R*1.10,h-.10)],k,zp(),zone=1,caps=False)
    for y,t in((.34,.07),(h*.52,.09),(h-.16,.06)):m.lathe([(R*1.045,y-t),(R*1.065,y-t),(R*1.060,y+t),(R*1.035,y+t)],k,zp(.7,1.2,0),zone=1,angle=40,caps=False)
    for i in range(16):
        a=TAU*(i+.5)/16
        if math.cos(a)>.90:continue
        plate(m,[(-.17,0),(0,-.20),(.17,0),(0,.20)],0,.02,flat3(GOLD if i%2 else 0x2f6a72),M=RY(a)@TR(0,h*.74,R*1.012),bevel=0)
    for i in range(12):a=TAU*i/12;m.tube([V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((R*1.11,h-.02),(R*.72,h+.76),(R*.18,h+1.46))],.016,4,wd(0xd8c088),angle=60) if math.cos(a)<.95 or 1 else None
    m.lathe([(R*.12,h+1.40),(R*.20,h+1.42),(R*.21,h+1.54),(R*.12,h+1.58)],16,wd(OAK),angle=40,caps=False)
    for i in range(4):a=TAU*i/8;tb(m,[(R*.18*math.sin(a),h+1.52,R*.18*math.cos(a)),(0,h+1.72,0),(-R*.18*math.sin(a),h+1.52,-R*.18*math.cos(a))],.025,OAK,5,3)
    dor(m,R*1.075,1.50,.92,0xb8432e,GOLD);
    for s in(-1,1):tb(m,[(s*1.05,0,R*1.30),(s*1.05,2.0,R*1.30)],.045,DK,7,1);ball(m,.06,brs(),M=TR(s*1.05,2.05,R*1.30),seg=8,rows=5)
    m.loft([[V3(x,y,z) for x in(-1.15,-.4,.4,1.15)]+[V3(x,y+.03,z) for x in(1.15,.4,-.4,-1.15)] for z,y in((R*.98,2.16),(R*1.2,1.96),(R*1.42,1.90))],zp(.7,1.15,.04),zone=1,angle=50);return m
def cubeh(m,wall,trim,dome,sand):
    w,d,h=W,D,H;PW=(lambda co,n,t:C(wall)*lerp(.70,1.06,sstep(-.6,.8,n.y*.6+n.z*.35+.25))*(1+.03*noise(co,2)));m.loft([[V3(sx*w/2*k,y,sz*d/2*k) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((0,1.02),(h*.5,1.0),(h,.985))],PW,angle=25,bevel=.07,segs=2)
    for s in(-1,1):bx(m,(w*.97,.26,.16),(0,h+.10,s*(d/2-.10)),wall,paint=PW,bev=.04);bx(m,(.16,.26,d*.90),(s*(w/2-.10),h+.10,0),wall,paint=PW,bev=.04)
    R=W*.28;ro(m,[(R*1.10,0),(R*1.12,.06),(R*1.02,.16),(R*1.0,.34)],(w*.15,h,0),wall,24,PW,caps=False);m.lathe([(R*1.05,.32),(R*1.07,.40),(R*.98,.62),(R*.78,.92),(R*.46,1.14),(0,1.24)],24,dome if callable(dome) else (lambda co,n,t:C(dome)*lerp(.60,1.18,sstep(-.6,.9,n.y+n.z*.2))),M=TR(w*.15,h,0),angle=60,zone=1 if callable(dome) else None);ro(m,[(.05,0),(.09,.06),(.03,.14),(.03,.26),(0,.36)],(w*.15,h+1.22,0),GOLD,8,brs())
    return PW
def h_sands():
    m=M_('h_sands');PW=cubeh(m,0xf0dcb0,0x7a5030,zp(.62,1.16,.04),1);w,d,h=W,D,H
    for x in(-1,1):
        for z in(-1,1):m.loft([[V3(x*(w/2-.10)+a*k,h+.20+y,z*(d/2-.10)+b*k) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((0,.12),(.20,.12),(.42,.03))],PW,angle=25)
    dor(m,d/2+.02,1.52,.92,0x2f6a72,0x7a5030,1);back(m,d/2+.02,(-w*.28,w*.28),1.62,.44,.52,0x7a5030,0,None,1,1);[bx(m,(.10,.10,.55),(-w*.36+i*w*.18,h-.32,-d/2-.12),0x6a4a2c,bev=.012) for i in range(5)]
    for s in(-1,1):win(m,TR(s*w*.32,1.55,d/2+.02),.44,.52,0x7a5030,0,None,1,1);win(m,RY(s*math.pi/2)@TR(0,1.55,w/2+.02),.50,.52,0x7a5030,0,None,1,1)
    for i in range(5):bx(m,(.10,.10,.55),(-w*.36+i*w*.18,h-.32,d/2+.12),0x6a4a2c,bev=.012)
    n=7
    for i in range(n):x0=-1.35+2.7*i/n;m.loft([[V3(x,y+q,z) for x in(x0,x0+2.7/n)]+[V3(x,y+q-.03,z) for x in(x0+2.7/n,x0)] for z,y,q in((d/2,2.42,0),(d/2+.55,2.26,-.05),(d/2+1.05,2.08,0))],zp(.72,1.16,0) if i%2==0 else flat3(0xf8ecd0),zone=1 if i%2==0 else None,angle=40)
    for s in(-1,1):tb(m,[(s*1.32,0,d/2+1.02),(s*1.32,2.08,d/2+1.02)],.035,DK,6,1)
    urn(m,(-1.75,0,d/2+.36),1.1,0xb8683a,0x2f6a72);urn(m,(-1.30,0,d/2+.30),.75,0xd89a5a,0x7a3a2a);return m
def h_bright():
    m=M_('h_bright');PW=cubeh(m,0xffffff,0x246093,0x2f7ac8,0);w,d,h=W,D,H;B=0x2a6fb8;dor(m,d/2+.02,1.55,.92,B,0x1f5590,1);back(m,d/2+.02,(-w*.28,w*.28),1.62,.44,.56,B,0,B)
    for s in(-1,1):win(m,TR(s*w*.32,1.62,d/2+.02),.44,.56,B,0,B);win(m,RY(s*math.pi/2)@TR(0,1.62,w/2+.02),.50,.56,B,0,B)
    for i in range(8):bx(m,(.80,.24+.0,.34),(-w/2-.42,.12+.36*i*.92,d/2-.20-.40*i),0xffffff,paint=PW,bev=.03);bx(m,(.80,.12+.33*i,.34),(-w/2-.42,(.12+.33*i)/2,d/2-.20-.40*i),0xffffff,paint=PW,bev=0)
    rn=random.Random(4)
    for i in range(34):                                             # bougainvillea over the door
        t=rn.random();x=lerp(.62,1.9,t)+rn.uniform(-.2,.2);y=lerp(2.05,2.75,rn.random())-.5*max(0,t-.5);[lf(m,(x,y,d/2+.06+rn.uniform(0,.14)),(math.sin(q),math.cos(q),.6),(0,0,1),.17,.075,0xc82f7a,0xff8ac0) for q in(0,2.1,4.2)] if i%3 else lf(m,(x,y,d/2+.06),(rn.uniform(-1,1),rn.uniform(-1,1),.5),(0,0,1),.2,.07,0x2f7030,0x7ab84a)
    tb(m,[(1.95,0,d/2+.10),(1.85,1.2,d/2+.08),(1.4,2.2,d/2+.08)],.035,0x6a4a2c,6,3);urn(m,(1.45,0,d/2+.40),.9,0xe8f0f8,0x2a6fb8);return m
def h_canyon():
    m=M_('h_canyon');w,d,h=W,D,H;A=lambda c:(lambda co,n,t:C(c)*lerp(.62,1.12,sstep(-.6,.85,n.y*.6+n.z*.3+.2))*(1+.10*noise(co,1.6)));m.loft([[V3(sx*w/2*k,y,sz*d/2*k) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((0,1.05),(h*.55,1.0),(h,.96))],A(0xd89a68),angle=25,bevel=.16,segs=2)
    m.loft([[V3(w*.12+sx*w*.34*k,h-.05+y,-.25+sz*d*.36*k) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((0,1.02),(1.0,1.0),(1.85,.95))],A(0xe0a878),angle=25,bevel=.13,segs=2)
    for i in range(6):tb(m,[(-w*.40+i*w*.16,h-.34,d*.38),(-w*.40+i*w*.16,h-.36,d*.5+.36)],.065,0x6a4428,7,1)
    for i in range(4):tb(m,[(-w*.10+i*w*.15,h+1.45,d*.05),(-w*.10+i*w*.15,h+1.43,d*.16+.28)],.050,0x6a4428,7,1)
    dor(m,d/2+.03,1.72,.90,0x4a8a8a,0x6a4428);win(m,TR(w*.30,1.60,d/2+.05),.48,.48,0x6a4428,0);win(m,TR(w*.12,h+.90,d*.36-.25+.02),.46,.46,0x6a4428,1)
    for s in(-1,1):win(m,RY(s*math.pi/2)@TR(0,1.60,w/2+.04),.50,.48,0x6a4428,0)
    for s in(-1,1):tb(m,[(-1.60+s*.20,0,d/2+.75),(-1.60+s*.17,h+.75,d/2-.05)],.036,0x8a6038,6,1)
    for i in range(9):y=.32+.36*i;z=lerp(d/2+.75,d/2-.05,y/(h+.75));tb(m,[(-1.84,y,z),(-1.36,y,z)],.026,LTW,6,1)
    for x in(.78,1.98):
        for k in range(6):y=2.18-.13*k;[tb(m,[(x+.02*a,y,d/2+.16),(x+.06*a,y-.10,d/2+.20)],lambda u:.022*(1-.7*u),0xc83a26,5,1) for a in(-1,1)]
    n=5
    for i in range(n):x0=-1.0+2.0*i/n;m.loft([[V3(x,y,z) for x in(x0,x0+2.0/n)]+[V3(x,y-.03,z) for x in(x0+2.0/n,x0)] for z,y in((d/2,2.24),(d/2+.85,1.98))],zp(.72,1.16,0) if i%2==0 else flat3(0xf4e4c4),zone=1 if i%2==0 else None,angle=40)
    urn(m,(1.72,0,d/2+.42),1.15,0xa85a34,0xf0dcb4);back(m,d/2+.05,(-w*.24,w*.24),1.60,.48,.48,0x6a4428,0);[tb(m,[(-w*.40+i*w*.16,h-.34,-d*.38),(-w*.40+i*w*.16,h-.36,-d*.5-.36)],.065,0x6a4428,7,1) for i in range(6)];back(m,d*.36+.25+.02,(w*.12,),h+.90,.46,.46,0x6a4428,1);return m
def h_jungle():
    m=M_('h_jungle');w,d,h=W,D,H;ST=lambda c:stn(c,.58,1.12,.22,2.2)
    for r in range(3):
        k=1-r*.22;y0=h*.45*r;hh=h*.45;n=6-r
        bx(m,(w*k-.10,hh,d*k-.10),(0,y0+hh/2,0),0x8a987c,paint=ST(0x7a886c),bev=0)
        for s in(-1,1):
            for i in range(n):
                for q in range(2):ww=w*k/n;c=vr(0x9aa88a,.12);bx(m,(ww-.025,hh/2-.02,.16),(-w*k/2+ww*(i+.5),y0+hh*(.25+.5*q),s*(d*k/2-.04)),c,paint=ST(c),bev=.028) if not(r==0 and s==1 and abs(-w*k/2+ww*(i+.5))<.40) else None
            for i in range(max(2,n-1)):
                for q in range(2):dd=d*k/max(2,n-1);c=vr(0x9aa88a,.12);bx(m,(.16,hh/2-.02,dd-.025),(s*(w*k/2-.04),y0+hh*(.25+.5*q),-d*k/2+dd*(i+.5)),c,paint=ST(c),bev=.028)
        bx(m,(w*k+.14,.13,d*k+.14),(0,y0+hh+.02,0),0xb4c0a4,paint=ST(0xb4c0a4),bev=.030)
        for x in(-1,1):plate(m,[(-.16,-.14),(.16,-.14),(.16,.02),(.08,.02),(.08,.14),(-.08,.14),(-.08,.02),(-.16,.02)],0,.05,wd([GOLD,0xb8402a,0x2f9a78][r]),M=TR(x*w*k*.30,y0+hh*.55,d*k/2+.04),bevel=.010)
    y=h*1.35;bx(m,(w*.34,1.15,w*.32),(0,y+.60,0),0,zone=1,paint=zp(),bev=.03);bx(m,(w*.44,.14,w*.42),(0,y+1.22,0),0xb4c0a4,paint=ST(0xb4c0a4),bev=.03)
    for i in range(5):bx(m,(.17,.34+.12*(2-abs(i-2)),.12),(-.62+.31*i,y+1.45+.06*(2-abs(i-2)),0),GOLD,paint=wd(GOLD),bev=.02)
    plate(m,[(-.24,.0),(.24,.0),(.24,.70),(-.24,.70)],0,.03,flat3(0x1a1a18),M=TR(0,y+.05,w*.16),bevel=0);glo(m,ro(m,[(0,0),(.10,.02),(.13,.12),(0,.34)],(0,y+.10,w*.16-.02),0xffb040,7,lambda co,n,t:lerp(C(0xff8a2a),C(0xfff0a0),sstep(.0,.8,n.z))))
    dor(m,d/2+.05,1.42,.86,0x6a4a2c,0x5a6a48)
    rn=random.Random(5)
    for k in range(9):
        x=rn.uniform(-w*.46,w*.46);L=rn.uniform(.5,1.2)
        if abs(x)<.7:x=math.copysign(.9,x)
        y1=h*.45+.06;Q=[V3(x,y1-.0-L*u,d/2+.10+.05*math.sin(u*5)) for u in [i/5 for i in range(6)]]
        for i,p in enumerate(Q[1:]):[lf(m,p,(s*.8,-.3,.6),(0,.5,.8),.20,.06,0x2f7030,0x8ac850) for s in(-1,1)]
    return m
def h_river():
    m=M_('h_river');w,d,h=W,D,H;base_(m,w+.5,d+.5,.20,0xb0aca0);bx(m,(w+.42,.10,d+.42),(0,.20,0),0xc8c4b8,paint=stn(0xc8c4b8),bev=.02)
    core(m,w*.90,d*.84,.22,h-.2,None,paint=lambda co,n,t:C(0xf6f0e0)*lerp(.72,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+.2)),bev=.01);RD=0xa8322a
    for x in(-1,-.36,.36,1):
        for s in(-1,1):tb(m,[(x*w*.46,.22,s*d*.44),(x*w*.46,h+.05,s*d*.44)],.095,RD,10,1);ro(m,[(.14,0),(.15,.04),(.11,.09)],(x*w*.46,.24,s*d*.44),0xc8c4b8,10,stn(0xc8c4b8),caps=False)
    for s in(-1,1):bx(m,(w*1.0,.14,.11),(0,h-.10,s*d*.44),RD,bev=.012);bx(m,(.11,.14,d*.92),(s*w*.46,h-.10,0),RD,bev=.012);bx(m,(w*.98,.07,.07),(0,h-.46,s*d*.44),GOLD,paint=brs(),bev=.01)
    for s in(-1,1):
        M=TR(s*w*.30,1.42,d*.42+.03);plate(m,[(-.46,-.62),(.46,-.62),(.46,.62),(-.46,.62)],0,.01,flat3(0xfff0cc),M=M,bevel=0,ao=0);lit(m,m.parts[-1][0])
        for i in range(-2,3):m.box((.035,1.24,.04),wd(RD),bevel=0,M=M@TR(i*.22,0,.02))
        for i in range(-2,3):m.box((.94,.035,.04),wd(RD),bevel=0,M=M@TR(0,i*.30,.02))
    dor(m,d*.42+.03,1.82,1.0,RD,0x5a1f1a,y=.22)
    for x in(-1,1):
        M=RY(math.pi)@TR(x*w*.20,1.55,d*.42+.03);plate(m,[(-.60,-.42),(.60,-.42),(.60,.42),(-.60,.42)],0,.01,flat3(0xfff0cc),M=M,bevel=0,ao=0);lit(m,m.parts[-1][0]);[m.box((.035,.84,.04),wd(RD),bevel=0,M=M@TR(i*.24,0,.02)) for i in range(-2,3)];[m.box((1.24,.035,.04),wd(RD),bevel=0,M=M@TR(0,i*.21,.02)) for i in range(-2,3)]
    def roof(y0,a,b,rise,n=5):                                 # a tiled roof that turns up at the corners
        K=48;f=lambda t:(1-t)**1.0;Pz=zp(.58,1.18,.04)
        def pt(i,t,lift=0):
            q=TAU*i/K;cx=max(-1,min(1,1.42*math.cos(q)));cz=max(-1,min(1,1.42*math.sin(q)));k=(1-t*.90);co=max(0,abs(cx)+abs(cz)-1.55)/.45;y=y0+rise*(t**1.35)+co*.42*(1-t)**2;return V3(cx*a*k,y+lift,cz*b*k)
        for r in range(n):
            t0,t1=r/n,(r+1)/n+.04;m.loft([[pt(i,t0,.0) for i in range(K)],[pt(i,t0,.085+(.035 if 1 else 0)*(1)) for i in range(K)],[pt(i,min(1,t1),.05) for i in range(K)]],lambda co,nn,t:Pz(co,nn,t)*(1.10 if t%2 else .88),zone=1,caps=False,angle=30)
        m.loft([[pt(i,0,.0) for i in range(K)],[pt(i,.5,-.06)*1.0 for i in range(K)]],wd(0x5a2f24),caps=False,angle=30)
        for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1)):m.tube([V3(sx*a*(1-t*.90),y0+rise*(t**1.35)+.42*(1-t)**2+.13,sz*b*(1-t*.90)) for t in [i/6 for i in range(7)]],.060,6,zp(.7,1.2,0),zone=1,angle=60);p=V3(sx*a,y0+.55,sz*b);ro(m,[(.05,0),(.08,.06),(.03,.16),(0,.24)],tuple(p),GOLD,7,brs())
        return y0+rise
    y1=roof(h+.02,w*.74,d*.80,1.25);tb(m,[(-.32,y1+.02,0),(.32,y1+.02,0)],.12,0,7,1,zone=1);ro(m,[(.12,0),(.16,.10),(.05,.26),(.09,.36),(0,.54)],(0,y1+.05,0),GOLD,9,brs())
    for s in(-1,1):x=s*w*.60;z=d*.62;tb(m,[(x,h+.10,z),(x,h-.12,z)],.010,CRM,4,1);lit(m,ro(m,[(.05,0),(.13,.05),(.15,.15),(.13,.25),(.05,.30)],(x,h-.44,z),0xff6a3a,10,lambda co,n,t:lerp(C(0xffc060),C(0xe8381e),sstep(.05,.15,abs(co.y-(h-.29))))));tb(m,[(x,h-.44,z),(x,h-.62,z)],.016,GOLD,4,1,brs())
    return m
def h_peaks():
    m=M_('h_peaks');w,d,h=W,D,H*.90;rn=random.Random(3);bx(m,(w-.3,h-.05,d-.3),(0,h/2,0),0x4a4a52,paint=stn(0x4a4a52),bev=0);rows=6
    for r in range(rows):
        y=h/rows*(r+.5)
        for s in(-1,1):
            n=6;off=.5 if r%2 else 0
            for i in range(n):
                x=-w/2+w/n*(i+.5)+(off*w/n*.5 if i<n-1 else 0)
                if s==1 and abs(x)<.72 and y<1.8:continue
                rocky(m,(x,y-.20,s*(d/2-.10)),(w/n*.54,h/rows*.56,.22),vr(0x92929c,.14),i+r*7+(s>0)*50,7,4,k=.12,flatb=0)
            k=4
            for i in range(k):rocky(m,(s*(w/2-.10),y-.20,-d/2+d/k*(i+.5)),(.22,h/rows*.56,d/k*.54),vr(0x92929c,.14),i+r*9+(s>0)*70,7,4,k=.12,flatb=0)
    for i in range(7):
        x=-w*.56+w*1.12*(i+.5)/7
        for q in range(4):z0=-d*.60+d*1.2*q/4;c=vr(0x4a4e5a,.14);bx(m,(w*1.12/7-.02,.075,d*1.2/4+.12),(x,h+.20-.115*(z0+d*.3)/1.0*.9,z0+d*.15),c,RX(.118),paint=stn(c),bev=.014)
    for x,z,s in((-1.6,.8,.24),(1.5,-.6,.26),(.3,1.1,.18),(-.5,-1.0,.20),(1.8,1.0,.17)):rocky(m,(x,h+.20-.12*z,z),(s,s*.75,s*.9),0x7a7a84,int(x*10)+30,7,5)
    dor(m,d/2+.05,1.62,.92,0x7a4a2c,0x4a3424)
    for s in(-1,1):win(m,TR(s*w*.31,1.45,d/2+.10),.42,.42,0x4a3424,1)
    back(m,d/2+.10,(-w*.24,w*.24),1.45,.42,.42,0x4a3424,1)
    P=lambda u:V3(lerp(-w*.62,w*.62,u),h+1.30-.62*math.sin(math.pi*u),d*.62)
    for s in(-1,1):tb(m,[(s*w*.62,0,d*.62),(s*w*.62,h+1.36,d*.62)],.045,DK,7,1);ball(m,.07,brs(),M=TR(s*w*.62,h+1.42,d*.62),seg=8,rows=5)
    m.tube([P(i/14) for i in range(15)],.012,4,wd(0xd8d0c0),angle=60)
    for i in range(10):p=P((i+.5)/10);c=(0x2f62b0,0xf6f4ea,0xc8322a,0x3a8a42,0xe8b428)[i%5];ww=.17;m.loft([[p+V3(a*ww,-q*.40,.03*math.sin(i*1.7+q*3)+b*.008) for a,b in((-1,1),(1,1),(1,-1),(-1,-1))] for q in(0,.5,1)],lambda co,n,t,c=c:C(c)*lerp(.72,1.08,sstep(-.6,.8,n.y+n.z*.4)),angle=40)
    chim(m,-1.4,-.7,h-.1,h+.95,0x7a7a84,.40);return m
def h_fire():
    m=M_('h_fire');R=W*.5;h=H*.9;k=16;ST=lambda c:stn(c,.55,1.25,.16,2)
    for r in range(5):
        y0=h/5*r+.08;y1=y0+h/5-.03;q=R*(1.08-.03*r)
        for i in range(k):
            a0=TAU*(i+(.5 if r%2 else 0))/k+.012;a1=a0+TAU/k-.024;am=(a0+a1)/2
            if abs(math.sin(am))<.30 and math.cos(am)>0 and r<3:continue
            c=vr(0x34343e,.16);m.loft([[V3(rr*math.sin(a),y,rr*math.cos(a)) for rr,y in((q-.26,y0),(q,y0),(q-.02,y1),(q-.26,y1))] for a in(a0,am,a1)],ST(c),angle=30,bevel=.022,segs=1)
    glo(m,m.lathe([(R*.99,.02),(R*.88,h*.96)],k*2,lambda co,n,t:lerp(C(0xff4a0a),C(0xffc040),sstep(h,.0,co.y)),caps=False,ao=0));glo(m,m.lathe([(R*1.16,.02),(R*1.10,.10),(R*1.0,.10)],k*2,lambda co,n,t:C(0xff7a1a),caps=False,ao=0))
    for i in range(k):a=TAU*i/k;m.loft([[RY(a)@V3(x*w,y,z) for x,z in((-1,R*1.02),(1,R*1.02),(1,R*1.24),(-1,R*1.24))] for y,w in((h*.98,.17),(h*1.10,.21),(h*1.26,.21))],ST(vr(0x44444e,.1)),angle=25,bevel=.02,segs=1)
    m.lathe([(R*1.25,h*1.12),(R*1.25,h*1.20),(0,h*1.24)],k*2,ST(0x2c2c36),angle=30,caps=False);ro(m,[(.52,0),(.50,.10),(.36,.80),(.42,.90),(.42,1.02),(.30,1.02),(.28,.80)],(W*.27,h*1.20,0),0x523432,10,ST(0x5a3a36),caps=False);glo(m,ro(m,[(.30,.94),(0,1.0)],(W*.27,h*1.20,0),0xff7a2a,10,flat3(0xff9a3a)));flame(m,(W*.27,h*1.20+.94,0),1.3,3,4)
    dor(m,R*1.04,1.56,.96,0x5a3428,0x9a4a30,1)
    for s in(-1,1):M=RY(s*.75)@TR(0,1.55,R*1.02);win(m,M,.36,.46,0x9a4a30,1,None,1,1,0xff8a3a,0xffd070);tb(m,[RY(s*.42)@V3(0,1.90,R*1.02),RY(s*.42)@V3(0,1.94,R*1.02+.22)],.022,IR,5,1,irn());lamp(m,tuple(RY(s*.42)@V3(0,1.62,R*1.02+.22)),0xff6a2a,0xffd880,1.1)
    return m
def balloonc(m,w,d,h,wall,fr):
    core(m,w*.80,d*.86,.10,h*.80,None,paint=wall,bev=.02);base_(m,w*.80,d*.86,.12,0xc8c4b8)
    for x in(-1,1):
        for z in(-1,1):bx(m,(.14,h*.82,.14),(x*w*.40,h*.41+.08,z*d*.43),fr,bev=.014)
    for s in(-1,1):bx(m,(w*.84,.12,.10),(0,h*.80+.06,s*d*.43),fr,bev=.01);bx(m,(.10,.12,d*.9),(s*w*.40,h*.80+.06,0),fr,bev=.01)
    y0=h*.80+.06;n=4
    for r in range(n):
        t0,t1=r/n,(r+1)/n+.05;f=lambda t:1-t*.94;K=20
        def rg(t,l):return [V3(max(-1,min(1,1.42*math.cos(TAU*i/K)))*w*.52*f(t),y0+1.25*t+l,max(-1,min(1,1.42*math.sin(TAU*i/K)))*d*.58*f(t)) for i in range(K)]
        Pz=zp(.60,1.16,.05);m.loft([rg(t0,0),rg(t0,.07),rg(min(1,t1),.04)],lambda co,nn,t:Pz(co,nn,t)*(1.08 if t%2 else .90),zone=1,caps=False,angle=30)
def h_sky():
    m=M_('h_sky');w,d,h=W,D,H;balloonc(m,w,d,h,lambda co,n,t:C(0xf4ecd8)*lerp(.70,1.06,sstep(-.6,.8,n.y*.5+n.z*.4+.2)),0x8a6038);dor(m,d*.43+.03,1.60,.90,0x4a7aa8,0x8a6038)
    for s in(-1,1):win(m,TR(s*w*.27,1.42,d*.43+.02),.44,.50,0x8a6038,1);win(m,RY(s*math.pi/2)@TR(0,1.42,w*.40+.02),.50,.50,0x8a6038,1)
    back(m,d*.43+.02,(-w*.19,w*.19),1.42,.48,.50,0x8a6038,1)
    cy_=h+4.55;K=16;Pb=zp(.62,1.14,.02);PV=lambda co,n,t:C(0xfff0cc)*lerp(.66,1.06,sstep(-.7,.9,n.y+n.z*.3))
    pr=[(.34,-1.72),(.62,-1.30),(1.10,-.72),(1.46,-.05),(1.50,.50),(1.28,1.10),(.80,1.55),(0,1.76)]
    for i in range(K):
        a0,a1=TAU*i/K,TAU*(i+1)/K;R=[]
        for r,y in pr:R.append([V3(r*q*math.sin(a),cy_+y,r*q*math.cos(a)) for a,q in((a0,.985),((a0+a1)/2,1.03),(a1,.985))])
        m.loft(R,Pb if i%2 else PV,zone=1 if i%2 else None,closed=False,caps=False,angle=70)
    m.lathe([(.35,-1.74),(.40,-1.70),(.40,-1.58),(.36,-1.56)],K,brs(),M=TR(0,cy_,0),angle=40,caps=False)
    for i in range(8):a=TAU*(i+.5)/8;tb(m,[(.38*math.sin(a),cy_-1.66,.38*math.cos(a)),(w*.44*math.copysign(min(1,abs(math.sin(a))*1.42),math.sin(a)),h*.80+.24,d*.48*math.copysign(min(1,abs(math.cos(a))*1.42),math.cos(a)))],.014,CRM,4,1)
    ro(m,[(.10,0),(.16,.06),(.14,.20),(0,.20)],(0,cy_-2.30,0),IR,8,irn());flame(m,(0,cy_-2.12,0),1.1,2,3)
    tb(m,[(-w*.34,h*.80,-d*.2),(-w*.34,h+1.30,-d*.2)],.04,DK,6,1);plate(m,[(0,-.16),(.62,-.16),(.46,0),(.62,.16),(0,.16)],-.012,.012,zp(.8,1.1,0),zone=1,M=TR(-w*.34,h+1.10,-d*.2),bevel=0);return m
def h_dream():
    m=M_('h_dream');w,d,h=W,D,H;V=0x8a68c0;balloonc(m,w,d,h,lambda co,n,t:lerp(C(0x9a7ad0),C(0xf0dcff),sstep(.2,2.4,co.y+.2*math.sin(co.x*3)))*lerp(.74,1.06,sstep(-.6,.8,n.y*.5+n.z*.4+.2)),0x5a3f8a);dor(m,d*.43+.03,1.58,.88,0x3f2f6a,GOLD,1)
    for s,yy in((-1,1.36),(1,1.62)):win(m,TR(s*w*.27,yy,d*.43+.02)@RZ(.14*s),.40,.48,GOLD,1,None,1,1,0xffb0e8,0xfff0ff)
    for x,yy in((-.9,1.5),(.1,1.2),(.95,1.62)):win(m,RY(math.pi)@TR(x,yy,d*.43+.02)@RZ(.12*x),.36,.44,GOLD,1,None,1,1,0xffb0e8,0xfff0ff)
    for s in(-1,1):win(m,RY(s*math.pi/2)@TR(.2*s,1.42,w*.40+.02)@RZ(-.12*s),.44,.52,GOLD,1,None,1,1,0xffb0e8,0xfff0ff)
    for (x,y,z,s,r) in((-1.25,h+2.25,0,.95,.35),(1.35,h+1.55,-.4,.62,-.5),(.25,h+3.35,.2,.74,.8)):
        M=TR(x,y,z)@RZ(r)@RX(r*.6)@RY(r);m.box((s,s,s),lambda co,n,t:lerp(C(0x7a58c0),C(0xe8c8ff),sstep(-.8,.9,n.y+n.x*.3)),bevel=.05,segs=2,M=M)
        for a in range(4):MM=M@RY(a*math.pi/2)@TR(0,0,s/2+.002);win(m,MM,s*.34,s*.36,GOLD,1,None,0,0,0xffb0e8,0xfff0ff)
    for y,R,t,c in((h+2.3,2.05,.5,0xffd070),(h+2.6,1.70,-.7,0x8af0ff)):glo(m,(m.tube([RX(t)@V3(R*math.sin(a),0,R*math.cos(a))+V3(0,y,0) for a in [TAU*i/40 for i in range(41)]],.026,5,flat3(c),angle=60,ao=0),m.parts[-1][0])[1])
    glo(m,m.lathe([(math.sin(math.pi*i/10)*.34,-math.cos(math.pi*i/10)*.34) for i in range(11)],14,lambda co,n,t:lerp(C(0xffe0a0),C(0xffffff),sstep(-.4,.9,n.y)),M=TR(-.2,h+4.7,0),angle=60));return m
def h_elder():
    m=M_('h_elder');R=W*.62;ys=.62;G=lambda co,n,t:lerp(C(0x3f7a34),C(0xa8d870),sstep(-.1,.95,n.y))*(1+.14*noise(co,3))
    m.lathe([(R*math.cos(math.pi/2*i/9)*(1+.02*(i%2)),R*ys*math.sin(math.pi/2*i/9)) for i in range(10)],30,G,deform=lambda v,a:v*(1+.035*math.sin(a*4+v.y*2)+.02*math.sin(a*11)),angle=70,caps=False)
    zf=W*.605;ro(m,[(1.14,-1.05),(1.14,.06),(1.02,.10)],(0,.94,zf),0x9a9288,24,stn(0x9a9288),RX(math.pi/2),caps=False)
    for i in range(18):a=TAU*i/18;c=vr(0xa8a094,.12);m.loft([[TR(0,.94,zf)@V3(q*math.sin(b),q*math.cos(b),z) for q in(.80,1.12) for z in((-.10,.16) if q<1 else (.16,-.10))] for b in(a+.02,a+TAU/36,a+TAU/18-.02)],stn(c),angle=30,bevel=.022,segs=1) if .94+1.0*math.cos(a)>.05 else None
    Mz=TR(0,.94,zf+.03);nn=7
    for i in range(nn):x0=-.80+1.60*i/nn+.005;x1=x0+1.60/nn-.010;t=lambda x:math.sqrt(max(.0004,.80**2-x*x));plate(m,[(x0,-t(x0)),((x0+x1)/2,-t((x0+x1)/2)),(x1,-t(x1)),(x1,t(x1)),((x0+x1)/2,t((x0+x1)/2)),(x0,t(x0))],-.03,.04,zp(.7,1.12,.06),zone=1,M=Mz,bevel=.005)
    m.box((.10,1.44,.02),irn(),bevel=.005,segs=1,M=Mz@TR(-.42,0,.05)) if 0 else [m.box((1.20,.075,.018),irn(),bevel=.004,segs=1,M=Mz@TR(-.10,y,.05)) for y in(-.36,.36)];ball(m,.055,brs(),M=Mz@TR(.12,0,.09),seg=10,rows=6)
    for s in(-1,1):p=V3(s*1.70,1.02,W*.425);M=TR(*p)@RY(s*.62)@RX(-.18);ro(m,[(.36,-.30),(.38,.04),(.27,.07),(.26,.02)],(0,0,0),0xa8a094,16,stn(0xa8a094),M@RX(math.pi/2),caps=False);lit(m,ro(m,[(.27,.03),(0,.034)],(0,0,0),0xffe09a,14,flat3(0xffe09a),M@RX(math.pi/2),ao=0));m.box((.54,.035,.03),wd(DK),bevel=0,M=M@TR(0,0,.045));m.box((.035,.54,.03),wd(DK),bevel=0,M=M@TR(0,0,.045))
    chim(m,W*.25,-.3,R*ys*.70,R*ys+.72,0x9a6a50,.40);bx(m,(1.9,.10,.62),(0,.05,zf+.46),0x9a9288,paint=stn(0x9a9288),bev=.02);rn=random.Random(8)
    for i in range(26):
        a=rn.uniform(-2.4,2.4)+math.pi*(i%2)*.0;q=rn.uniform(.25,.90);el=math.acos(q);p=V3(R*q*math.sin(a),R*ys*math.sin(el),R*q*math.cos(a))
        if p.z>zf-.7 and abs(p.x)<1.2:continue
        c=(0xffffff,0xffd84a,0xff9ac0,0x9ac0ff)[i%4];[lf(m,tuple(p+V3(0,.03,0)),(math.sin(b),.4,math.cos(b)),(0,1,0),.10,.035,c,c) for b in(0,2.1,4.2)];lf(m,tuple(p),(rn.uniform(-1,1),1.2,rn.uniform(-1,1)),(1,0,0),.22,.035,0x3f7a34,0xa8d870)
    return m
def h_dead():
    m=M_('h_dead');w,d,h=W,D,H*.90;S=lambda c:stn(c,.56,1.12,.16,2);base_(m,w+.24,d+.24,.24,0x6a6a76);core(m,w*.94,d*.88,.10,h-.05,None,paint=S(0x7a7a88),bev=.03)
    for s in(-1,1):
        for r in range(6):c=vr(0x8a8a98,.10);bx(m,(.34 if r%2 else .26,h/6-.02,.34),(s*(w*.47-.02),.10+h/6*(r+.5),d*.44-.06),c,paint=S(c),bev=.025);bx(m,(.34 if r%2 else .26,h/6-.02,.34),(s*(w*.47-.02),.10+h/6*(r+.5),-d*.44+.06),c,paint=S(c),bev=.025)
    bx(m,(w*1.06,.17,d*1.04),(0,h+.06,0),0x9a9aa8,paint=S(0x9a9aa8),bev=.03);rise=1.50
    for z in(-1,1):plate(m,[(-w*.52,h+.14),(w*.52,h+.14),(0,h+.14+rise)],-.07,.07,S(0x84849a),M=TR(0,0,z*d*.47),bevel=.01)
    slope(m,w*1.14,d*1.10,h+.06,rise+.16,5,5,None,0x4a4a58,th=.07)
    for x in(-w*.30,w*.30):ro(m,[(.26,0),(.27,.08),(.19,.14),(.18,.20),(.165,h-.36),(.20,h-.30),(.27,h-.18),(.27,h-.06)],(x,.10,d*.55),0xa8a8b6,14,S(0xb0b0be),caps=False)
    bx(m,(w*.82,.20,.55),(0,h+.0,d*.52),0x9a9aa8,paint=S(0x9a9aa8),bev=.03);ro(m,[(.30,-.05),(.32,.02),(.24,.07),(0,.08)],(0,h+.72,d*.545),0xb0b0be,14,S(0xb0b0be),RX(math.pi/2));skull(m,(0,h+.58,d*.60),1.7,None,0xd8d4c8)
    dor(m,d*.44+.05,1.78,.98,0x3a3f4c,0x5a5a66,1);lamp(m,(-.78,1.86,d*.44+.22),0x5af0a0,0xe0ffe8,1.2);lamp(m,(.78,1.86,d*.44+.22),0x5af0a0,0xe0ffe8,1.2)
    for s in(-1,1):win(m,RY(s*math.pi/2)@TR(0,1.55,w*.47+.02),.34,.70,0x5a5a66,1,None,1,1,0x5af0a0,0xc8ffe0);urn(m,(s*1.80,0,d*.62),.95,0x5a5a66,0x9a9aa8)
    back(m,d*.44+.02,(-.95,.95),1.55,.34,.70,0x5a5a66,1,None,1,1,g0=0x5af0a0,g1=0xc8ffe0)
    for s in(-1,1):ro(m,[(.10,0),(.14,.06),(.06,.14),(.10,.24),(0,.40)],(s*w*.50,h+.14,d*.50),0x9a9aa8,8,S(0x9a9aa8))
    return m
def h_machine():
    m=M_('h_machine');R=W*.49;h=H;B0,B1=0xb8863a,0xe0b45a;k=12
    for r in range(3):
        y0=h/3*r+.06;y1=y0+h/3-.02
        for i in range(k):
            a0=TAU*(i+(.5 if r%2 else 0))/k+.010;a1=a0+TAU/k-.020;am=(a0+a1)/2
            if abs(math.sin(am))<.30 and math.cos(am)>0 and r<2:continue
            c=vr(0xc8963f,.10);m.loft([[V3(rr*math.sin(a),y,rr*math.cos(a)) for rr,y in((R-.10,y0),(R,y0),(R,y1),(R-.10,y1))] for a in(a0,am,a1)],irn(c,1.0),angle=30,bevel=.012,segs=1)
            for y in(y0+.10,y1-.10):[nail(m,tuple(V3((R+.004)*math.sin(a),y,(R+.004)*math.cos(a))),RY(a),.030,0x8a6226) for a in(a0+.07,)]
    m.lathe([(0,0),(R*.965,0),(R*.965,h),(0,h)],k*2,irn(0x8a642c,.6))
    for y in(.06,h):m.lathe([(R*1.0,y-.08),(R*1.07,y-.07),(R*1.07,y+.07),(R*1.0,y+.08)],k*2,irn(0x7a5a2c),caps=False,angle=30)
    m.lathe([(R*1.03,h),(R*.98,h+.34),(R*.80,h+.72),(R*.48,h+1.0),(R*.16,h+1.12),(0,h+1.13)],k*2,irn(B1,1.2),angle=40)
    for i in range(6):a=TAU*i/6;m.tube([V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((R*1.04,h),(R*1.0,h+.34),(R*.82,h+.74),(R*.49,h+1.03),(R*.14,h+1.16))],.040,6,irn(0x7a5a2c),angle=60)
    ro(m,[(.22,0),(.30,.05),(.30,.14),(.12,.18),(.10,.5),(0,.52)],(0,h+1.10,0),B1,10,brs());ro(m,[(.20,0),(.20,1.45),(.27,1.50),(.27,1.66),(.18,1.66)],(W*.26,h+.55,-.2),0x5a5048,10,irn(0x5a5048),caps=False)
    dor(m,R*1.0,1.62,.94,0x7a5a34,0x5a4428);M=RZ(0)
    for x,y,rr,n_,c in((-R*.98,h*.62,.88,14,0x9a7030),(-R*1.02,h*.24,.42,9,0x7a848e)):
        q=Model('tmp') if 0 else None;MM=RY(-math.pi/2)
        P=irn(c,1.2);pts=[];
        for i in range(n_):
            for dd,qq in((-.30,.84),(-.18,1.0),(.18,1.0),(.30,.84)):a=TAU*(i+dd)/n_;pts.append((rr*qq*math.sin(a),rr*qq*math.cos(a)))
        plate(m,pts,0,.12,P,M=TR(x,y,.35 if rr>.5 else -.85)@MM,bevel=.008);ro(m,[(rr*.62,.12),(rr*.60,.15),(0,.15)],(0,0,0),0,16,irn(hx(c,.6)),TR(x,y,.35 if rr>.5 else -.85)@MM@RX(math.pi/2));ro(m,[(rr*.20,.14),(rr*.20,.22),(0,.24)],(0,0,0),0,9,brs(),TR(x,y,.35 if rr>.5 else -.85)@MM@RX(math.pi/2))
    for a in(.78,-.78,1.9):M=RY(a)@TR(0,h*.60,R*1.0);ro(m,[(.27,-.02),(.32,.02),(.32,.07),(.24,.10),(.23,.04)],(0,0,0),B1,14,brs(),M@RX(math.pi/2),caps=False);lit(m,ro(m,[(.24,.04),(0,.045)],(0,0,0),0xffe08a,12,flat3(0xffe59a),M@RX(math.pi/2),ao=0))
    tb(m,[(R*1.02,.3,.6),(R*1.22,.4,.7),(R*1.22,h-.5,.7),(R*.98,h-.2,.6)],.070,0xa8683a,8,4,irn(0xa8683a,1.2));return m
def h_under():
    m=M_('h_under');h=H;ST=lambda co,n,t:lerp(C(0xc8b89a),C(0xfff6e4),sstep(-.6,.9,n.z*.4+n.y*.4+.3))*(1+.05*math.sin(math.atan2(co.x,co.z)*22))
    m.lathe([(0,-.02),(W*.46,0),(W*.40,.18),(W*.345,.9),(W*.315,1.9),(W*.335,2.6),(W*.40,3.0),(0,3.0)],28,ST,deform=lambda v,a:V3(v.x*(1+.02*math.sin(a*7)),v.y,v.z*(1+.02*math.sin(a*7))),angle=60);R=W*.76;y=h*.98
    m.lathe([(W*.36,-.05),(R*.70,-.12),(R*.97,-.02)],36,lambda co,n,t:C(0xffe0d0)*(.92 if int(math.atan2(co.x,co.z)/TAU*72)%2 else .74),M=TR(0,y,0),caps=False,angle=30)
    CAP=zp(.60,1.18,.04,2);m.lathe([(R*.97,-.03),(R*1.02,.05),(R*.98,.24),(R*.84,.62),(R*.60,.98),(R*.30,1.20),(0,1.27)],36,CAP,M=TR(0,y,0),zone=1,angle=60)
    for i,(a,q,s) in enumerate(((.3,.52,.30),(1.3,.70,.24),(2.2,.45,.27),(3.1,.72,.26),(4.0,.50,.31),(5.0,.74,.23),(5.8,.62,.20),(0.0,.86,.17),(1.9,.88,.15),(3.7,.90,.16),(4.6,.10,.26))):
        yy=y+1.27*math.sqrt(max(0,1-q**2.1));n=V3(q*math.sin(a)*1.1,1.0-q*.55,q*math.cos(a)*1.1).normalized();M=TR(R*q*math.sin(a),yy-.02,R*q*math.cos(a))@V3(0,1,0).rotation_difference(n).to_matrix().to_4x4();lit(m,ro(m,[(s,-.02),(s*.92,.045),(s*.5,.075),(0,.085)],(0,0,0),0xf8d0ff,12,lambda co,nn,t:lerp(C(0xe8a8ff),C(0xffffff),sstep(.2,1,nn.y)),M))
    dor(m,W*.408,1.48,.84,0x6a3f7a,0x4a3020,1)
    for a in(.85,-.85):M=RY(a)@TR(0,1.72,W*.325);ro(m,[(.25,-.05),(.29,.03),(.21,.07),(.20,.02)],(0,0,0),DK,14,wd(DK),M@RX(math.pi/2),caps=False);lit(m,ro(m,[(.21,.03),(0,.034)],(0,0,0),0xa8ffe0,12,flat3(0xa8ffe0),M@RX(math.pi/2),ao=0));m.box((.42,.03,.03),wd(DK),bevel=0,M=M@TR(0,0,.045));m.box((.03,.42,.03),wd(DK),bevel=0,M=M@TR(0,0,.045))
    lamp(m,(.72,1.42,W*.40),0x5af0d0,0xe0fff8,1.2);tb(m,[(.66,1.86,W*.33),(.72,1.90,W*.40),(.72,1.80,W*.40)],.018,IR,5,2,irn())
    for x,z,hh,r in((-1.75,1.35,.55,.24),(-2.05,.95,.34,.17),(1.80,1.2,.42,.20)):
        tb(m,[(x,0,z),(x+.03,hh,z)],lambda u,r=r:r*(.32-.08*u),0xf0e4cc,7,2,lambda co,n,t:C(0xf0e4cc)*lerp(.7,1.05,sstep(-.6,.9,n.y+n.z)));m.lathe([(0,-.02),(r,-.03),(r*1.03,.02),(r*.8,r*.5),(0,r*.75)],14,CAP,M=TR(x+.03,hh,z),zone=1,angle=60)
    return m
def cottage_(m,thatch):
    w,d,h=W,D,H*.85;base_(m,w*.96,d*.90,.26,0x9a948a);core(m,w*.93,d*.86,.10,h-.05,None,paint=lambda co,n,t:C(0xf8f0dc)*lerp(.72,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+.2))*(1+.03*noise(co,3)),bev=.03);T=0x5a3a26
    for s in(-1,1):
        for x in(-1,-.42,.42,1):bx(m,(.13,h-.10,.07),(x*w*.46,h/2+.05,s*d*.435),T,bev=.012)
        for y in(.32,h*.55,h-.02):bx(m,(w*.95,.12,.07),(0,y,s*d*.435),T,bev=.012) if not(s==1 and y<1.9) else [bx(m,(w*.30,.12,.07),(q*w*.325,y,s*d*.435),T,bev=.012) for q in(-1,1)]
        for q in(-1,1):bx(m,(.10,1.12,.06),(q*w*.33,.90,s*d*.44),T,RZ(q*.72),bev=.010) if s==-1 else None
        for z in(-1,0,1):bx(m,(.07,h-.10,.13),(s*w*.468,h/2+.05,z*d*.41),T,bev=.012)
        bx(m,(.07,.12,d*.90),(s*w*.468,h*.55,0),T,bev=.012)
    rise=1.62
    for z in(-1,1):plate(m,[(-w*.465,h),(w*.465,h),(0,h+rise)],-.05,.05,lambda co,n,t:C(0xf8f0dc)*lerp(.72,1.05,sstep(-.6,.8,abs(n.z)*.5+n.y*.5)),M=TR(0,0,z*d*.42),bevel=0);bx(m,(.12,rise-.05,.07),(0,h+rise/2,z*d*.44),T,bev=.01);[bx(m,(.10,1.15,.06),(q*w*.17,h+.42,z*d*.445),T,RZ(q*.62),bev=.01) for q in(-1,1)]
    if thatch:
        P=lambda co,n,t:lerp(C(0x8a6a2c),C(0xe0bc5c),sstep(-.4,.9,n.y))*(1.06 if t%2 else .92)*(1+.10*noise(co,8))
        for s in(-1,1):
            R=[]
            for i in range(19):
                z=-d*.60+d*1.20*i/18;e=.05*math.sin(i*1.9+s)+.05*(i%2);f=1-.10*(abs(i-9)/9)**4;R.append([V3(s*(w*.61),h-.44+e,z*f),V3(s*(w*.65),h-.18+e*.6,z),V3(s*w*.36,h+.92,z),V3(s*.10,h+rise+.34,z),V3(0,h+rise+.36,z),V3(0,h+rise+.02,z),V3(s*(w*.52),h-.24,z*f)])
            m.loft(R,P,angle=40)
        m.loft([[V3(x,h+rise+y+.03*math.sin(i*2.2),-d*.61+d*1.22*i/12) for x,y in((-.42,.02),(-.24,.34),(0,.46),(.24,.34),(.42,.02))] for i in range(13)],lambda co,n,t:P(co,n,t)*.90,angle=40);[m.tube([V3(s*(.10+.34*(k%2)),h+rise+.30-.30*(k%2),-d*.58+d*1.16*k/14) for k in range(15)],.016,4,wd(0x8a6030),angle=60) for s in(-1,1)]
    else:slope(m,w*1.18,d*1.16,h-.22,rise+.42,6,7,1,th=.055);tb(m,[(0,h+rise+.30,-d*.59),(0,h+rise+.30,d*.59)],.10,0,7,1,zone=1)
    return w,d,h,rise
def h_shire():
    m=M_('h_shire');w,d,h,rise=cottage_(m,1);chim(m,w*.28,-.5,h+.6,h+rise+1.0,0xa8604a,.46);dor(m,d*.43+.05,1.52,.90,0x3f7a4a,0x5a3a26,1);rn=random.Random(2)
    for s in(-1,1):
        win(m,TR(s*w*.315,1.42,d*.43+.04),.50,.52,0x5a3a26,1,0x3f7a4a);bx(m,(.80,.18,.20),(s*w*.315,1.02,d*.43+.16),0x7a5230,bev=.015)
        for i in range(9):x=s*w*.315-.34+.085*i;c=(0xe8504a,0xffd040,0xff9ac0,0xffffff)[i%4];lf(m,(x,1.10,d*.43+.18),(rn.uniform(-.5,.5),1,.5),(1,0,0),.17,.04,0x2f7030,0x7ab84a);[lf(m,(x,1.22+.04*(i%3),d*.43+.22),(math.sin(b),.6,math.cos(b)),(0,1,0),.07,.030,c,c) for b in(0,2.1,4.2)]
        win(m,RY(s*math.pi/2)@TR(0,1.42,w*.465+.02),.54,.52,0x5a3a26,1,0x3f7a4a)
        m.lathe([(0,0),(.42,.02),(.50,.24),(.36,.50),(0,.58)],12,lambda co,n,t:lerp(C(0x2f6a2c),C(0x9ad060),sstep(-.4,.9,n.y))*(1+.2*noise(co,6)),deform=lambda v,a:v*(1+.08*math.sin(a*5+v.y*9)),M=TR(s*1.72,0,d*.43+.52),angle=60)
    win(m,TR(0,h+.62,d*.42+.05),.42,.42,0x5a3a26,1);back(m,d*.43+.04,(-w*.21,w*.21),1.42,.54,.52,0x5a3a26,1,0x3f7a4a);win(m,RY(math.pi)@TR(0,h+.62,d*.42+.05),.42,.42,0x5a3a26,1);return m
def h_market():
    m=M_('h_market');w,d,h,rise=cottage_(m,0);chim(m,-w*.28,-.5,h+.6,h+rise+.9,0x9a5a48,.44);dor(m,d*.43+.05,1.60,.94,0x2f6a72,0x5a3a26)
    for s in(-1,1):
        win(m,TR(s*w*.315,1.36,d*.43+.04),.62,.62,0x5a3a26,1);n=5;x0=s*w*.315-.58
        for i in range(n):a=x0+1.16*i/n;c=i%2==0;m.loft([[V3(x,y,z) for x in(a,a+1.16/n)]+[V3(x,y-.03,z) for x in(a+1.16/n,a)] for z,y in((d*.43+.02,2.12),(d*.43+.72,1.80),(d*.43+.74,1.62))],zp(.72,1.16,0) if c else flat3(0xfff4dc),zone=1 if c else None,angle=30)
        bx(m,(1.10,.06,.46),(s*w*.315,.86,d*.43+.30),LTW,bev=.01);[tb(m,[(s*w*.315+q*.48,0,d*.43+.46),(s*w*.315+q*.48,.84,d*.43+.46)],.028,DK,6,1) for q in(-1,1)]
        for i in range(6):x=s*w*.315-.40+.16*i;c=((0xe8882a,0xc83a2e,0x8ab83a),(0xc89a5a,0xe8c878,0x9a5a34))[s>0][i%3];ball(m,.075,lambda co,n,t,c=c:C(c)*lerp(.66,1.15,sstep(-.6,.9,n.y+n.z*.3)),M=TR(x,.96,d*.43+.28+.08*(i%2)),seg=9,rows=6)
        win(m,RY(s*math.pi/2)@TR(0,1.40,w*.465+.02),.54,.56,0x5a3a26,1)
    back(m,d*.43+.04,(-w*.21,w*.21),1.40,.56,.56,0x5a3a26,1);win(m,RY(math.pi)@TR(0,h+.62,d*.42+.05),.42,.42,0x5a3a26,1);tb(m,[(.72,2.36,d*.43+.02),(.72,2.40,d*.43+.86)],.028,IR,6,1,irn());plate(m,[(-.32,-.22),(.32,-.22),(.32,.18),(0,.30),(-.32,.18)],-.025,.025,wd(0x2f5a62),M=TR(.72,2.02,d*.43+.56)@RY(math.pi/2),bevel=.008);[ro(m,[(.13,0),(.12,.02),(0,.025)],(0,0,0),GOLD,10,brs(),TR(.72+q*.026,2.02,d*.43+.56)@RY(q*math.pi/2)@RX(math.pi/2)) for q in(-1,1)];return m
def h_empire():
    m=M_('h_empire');w,d,h=W,D,H;MB=lambda c=0xf4f0e6:(lambda co,n,t:C(c)*lerp(.70,1.05,sstep(-.6,.85,n.y*.6+n.z*.35+.2))*(1+.03*noise(co,2)))
    for i in range(3):bx(m,(w*(1.10-.06*i),.12,d*(1.16-.09*i)),(0,.06+.12*i,.10-.05*i),0xe8e4d8,paint=MB(0xe8e4d8),bev=.02)
    core(m,w*.80,d*.72,.36,h-.05,None,paint=MB(),bev=.03);yb=.36
    for x in(-1.5,-.5,.5,1.5):
        X=x*w*.268;m.lathe([(.25,0),(.26,.07),(.20,.12),(.185,.18),(.16,h-.42),(.18,h-.36)],20,MB(),deform=lambda v,a:V3(v.x*(1-.05*(round(a/TAU*20)%2)*(.15<v.y<h-.4)),v.y,v.z*(1-.05*(round(a/TAU*20)%2)*(.15<v.y<h-.4))),M=TR(X,yb,w*.40),angle=40,caps=False)
        for s in(-1,1):m.tube([V3(X+s*(.17+.075*math.cos(a)*(1-i*.05)),yb+h-.27+.075*math.sin(a)*(1-i*.05),w*.40) for i,a in enumerate([k*.65 for k in range(12)])],.030,5,MB(),angle=60)
        bx(m,(.50,.09,.46),(X,yb+h-.12,w*.40),0,paint=MB(),bev=.015)
    bx(m,(w*1.02,.26,d*1.06),(0,yb+h+.05,.06),0,paint=MB(),bev=.02);bx(m,(w*1.03,.06,d*1.07),(0,yb+h+.14,.06),GOLD,paint=brs(),bev=.01)
    for i in range(9):bx(m,(.16,.15,.05),(-w*.44+w*.11*i,yb+h+.02,d*.60),0,paint=MB(0xd8d0bc),bev=.008)
    rise=1.02
    for z in(-1,1):plate(m,[(-w*.50,yb+h+.18),(w*.50,yb+h+.18),(0,yb+h+.18+rise)],-.05,.05,MB(0xe8dcc8),M=TR(0,0,.06+z*d*.48),bevel=.01)
    ro(m,[(.26,0),(.28,.03),(.20,.07),(0,.09)],(0,yb+h+.52,.06+d*.49),GOLD,16,brs(),RX(math.pi/2));[tb(m,[(s*.32,yb+h+.36,.06+d*.52),(s*.66,yb+h+.30,.06+d*.52),(s*1.10,yb+h+.26,.06+d*.52)],lambda u:.05*(1-u*.7),GOLD,5,3,brs()) for s in(-1,1)]
    slope(m,w*1.10,d*1.14,yb+h+.12,rise+.18,5,9,1,th=.05,step=0)
    for k in range(9):
        for s in(-1,1):z=.06-d*.57+d*1.14*(k)/8.0;m.tube([V3(s*w*.55,yb+h+.24,z),V3(0,yb+h+.12+rise+.32,z)],.045,5,zp(.7,1.2,0),zone=1,angle=60)
    for x,y in((-w*.52,yb+h+.22),(w*.52,yb+h+.22),(0,yb+h+rise+.36)):ro(m,[(.09,0),(.13,.05),(.05,.12),(.10,.22),(0,.38)],(x,y,.06+d*.55),GOLD,9,brs())
    dor(m,d*.36+.04,1.86,1.02,0x7a3a2a,GOLD,y=yb);[win(m,RY(s*math.pi/2)@TR(0,yb+1.55,w*.40+.02),.44,.80,0xd8d0bc,0,None,1,1) for s in(-1,1)];back(m,d*.36+.02,(-1.0,1.0),yb+1.55,.44,.80,0xd8d0bc,0,None,1,1);return m
def h_giant():
    m=M_('h_giant');h=H;BK=lambda co,n,t:lerp(C(0x4a3020),C(0xa07048),sstep(-.7,.9,n.z*.4+n.y*.5+.25))*(1+.20*math.sin(math.atan2(co.x,co.z)*13+co.y*1.1))
    m.lathe([(0,-.02),(W*.62,0),(W*.47,.35),(W*.40,1.1),(W*.36,h),(W*.33,h*1.6),(W*.36,h*2.15),(W*.44,h*2.45),(0,h*2.5)],30,BK,deform=lambda v,a:v*1 if v.y>.8 else V3(v.x*(1+.16*math.sin(a*5+.8)**2*(1-v.y/.8)),v.y,v.z*(1+.16*math.sin(a*5+.8)**2*(1-v.y/.8))),angle=60)
    LF=lambda co,n,t:lerp(C(0x2a5f2a),C(0x9ad05a),sstep(-.5,.9,n.y))*(1+.16*noise(co,1.6))
    for x,y,z,s in((0,h*2.75,0,2.55),(-2.0,h*2.45,.5,1.65),(1.95,h*2.50,-.3,1.75),(.4,h*2.42,1.95,1.55),(-.5,h*2.5,-1.9,1.6),(.9,h*3.15,.5,1.5)):m.lathe([(s*math.sin(math.pi*i/8),-s*.74*math.cos(math.pi*i/8)) for i in range(9)],14,LF,M=TR(x,y,z),deform=lambda v,a,s=s:v*(1+.10*math.sin(a*4+v.y*2.2)+.05*math.sin(a*9)),angle=50)
    yp=h*1.20;Rp=W*.62
    for i in range(20):a0=TAU*i/20;a1=a0+TAU/20-.02;c=vr(LTW,.12);m.loft([[V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((W*.33,yp),(Rp,yp),(Rp,yp+.08),(W*.33,yp+.08))] for a in(a0,a1)],wd(c),angle=30)
    for i in range(10):a=TAU*(i+.5)/10;p=V3((Rp-.10)*math.sin(a),yp,(Rp-.10)*math.cos(a));tb(m,[p,p+V3(0,.72,0)],.040,DK,6,1);tb(m,[p+V3(0,.0,0),(W*.36*math.sin(a),yp-.95,W*.36*math.cos(a))],.055,DK,6,1)
    m.tube([V3((Rp-.10)*math.sin(a),yp+.70,(Rp-.10)*math.cos(a)) for a in [TAU*i/20 for i in range(21)]],.034,6,wd(OAK),angle=60)
    dor(m,W*.415,1.50,.92,0x7a4a2a,0x4a3020,1)
    for a,y in((.85,1.9),(-.8,2.2),(2.6,1.7)):M=RY(a)@TR(0,y,W*.375);ro(m,[(.27,-.06),(.31,.03),(.22,.07),(.21,.02)],(0,0,0),DK,14,wd(DK),M@RX(math.pi/2),caps=False);lit(m,ro(m,[(.22,.03),(0,.034)],(0,0,0),0xffe09a,12,flat3(0xffdf96),M@RX(math.pi/2),ao=0));m.box((.44,.03,.03),wd(DK),bevel=0,M=M@TR(0,0,.045));m.box((.03,.44,.03),wd(DK),bevel=0,M=M@TR(0,0,.045))
    M=TR(0,yp+.08,0);dor(m,W*.345,1.42,.76,0x7a4a2a,0x4a3020,1,y=yp+.08);lamp(m,(.72,1.72,W*.45),s=1.4);tb(m,[(.62,2.30,W*.36),(.72,2.34,W*.45),(.72,2.20,W*.45)],.020,IR,5,2,irn())
    for s in(-1,1):tb(m,[RY(1.25)@V3(s*.20,0,W*.62+.3),RY(1.25)@V3(s*.18,yp+.7,W*.55)],.035,DK,6,1)
    for i in range(9):y=.35+.38*i;z=lerp(W*.62+.3,W*.55,y/(yp+.7));tb(m,[RY(1.25)@V3(-.22,y,z),RY(1.25)@V3(.22,y,z)],.026,LTW,6,1)
    return m
def h_godbones():
    m=M_('h_godbones');w,d,h=W*1.3,W*.7,H*.62;BN=lambda co,n,t:C(0xf4ead0)*lerp(.62,1.06,sstep(-.7,.9,n.y+n.z*.3));base_(m,w,d,.20,0x9a9488);core(m,w*.96,d*.92,.10,h,None,paint=wd(0x7a6250),bev=.02)
    for s in(-1,1):
        for i in range(9):bx(m,(w*.96/9-.02,h-.06,.05),(-w*.48+w*.96/9*(i+.5),h/2+.10,s*(d*.46+.01)),vr(0x8a705c,.10),bev=0) if not(s==1 and abs(-w*.48+w*.96/9*(i+.5))<.55) else None
        for i in range(5):bx(m,(.05,h-.06,d*.92/5-.02),(s*(w*.48+.01),h/2+.10,-d*.46+d*.92/5*(i+.5)),vr(0x8a705c,.10),bev=0)
    rise=1.90
    for z in(-1,1):plate(m,[(-w*.48,h+.06),(w*.48,h+.06),(0,h+rise)],-.05,.05,wd(0x6a5444),M=TR(0,0,z*d*.46),bevel=0)
    slope(m,w*1.10,d*1.18,h-.10,rise+.28,5,6,1,th=.06)
    for z in(-1.05,-.52,0,.52,1.05):                              # great ribs over the roof
        for s in(-1,1):m.tube(spline([V3(s*(w*.60),0,z*d*.55),V3(s*(w*.66),1.4,z*d*.55),V3(s*(w*.46),2.95,z*d*.55),V3(s*.18,h+rise+.62,z*d*.55)],5),lambda u:.13*(1-.35*u)+.03*(u<.06),8,BN,angle=60)
    m.tube([V3(0,h+rise+.56,z) for z in(-d*.66,-d*.3,0,d*.3,d*.66)],.13,8,BN,angle=60);[ro(m,[(.10,0),(.19,.05),(.19,.14),(.10,.19)],(0,h+rise+.46,-d*.62+d*1.24*i/8),0,8,BN,caps=False) for i in range(9)]
    for s in(-1,1):m.tube(spline([V3(s*.66,0,d*.62),V3(s*.80,1.1,d*.62),V3(s*.50,2.0,d*.62),V3(s*.04,2.40,d*.62)],5),lambda u:.095*(1-.45*u),8,BN,angle=60)
    dor(m,d*.46+.05,1.64,.96,0x6a4636,0x4a3428);skull(m,(0,h+.95,d*.50),3.0,None,0xf0e6cc)
    back(m,d*.46+.05,(-1.75,0,1.75),1.05,.48,.46,0x4a3428,1)
    for s in(-1,1):win(m,TR(s*1.75,1.05,d*.46+.05),.48,.46,0x4a3428,1);m.tube(spline([V3(s*.42,h+1.30,d*.52),V3(s*.95,h+1.42,d*.56),V3(s*1.22,h+1.92,d*.58)],4),lambda u:.085*(1-.8*u),7,BN,angle=60)
    return m
def h_hive():
    m=M_('h_hive');R=W*.5;h=H*1.2;WX=lambda c:(lambda co,n,t:C(c)*lerp(.62,1.14,sstep(-.6,.85,n.y*.6+n.z*.35+.2))*(1+.06*noise(co,3)));hexr=lambda q,y,z=0:[V3(q*math.sin(TAU*(i+.5)/6),y,q*math.cos(TAU*(i+.5)/6)) for i in range(6)]
    m.loft([hexr(R*1.10,0),hexr(R*1.12,.12),hexr(R*1.0,.22),hexr(R*.985,h)],WX(0xe0ac3a),angle=20,bevel=.03,segs=1)
    for f in range(6):
        M=RY(TAU*f/6);ap=R*math.cos(math.pi/6)*.995
        for r in range(4):
            for c in range(-1,2):
                x=c*.62+(.31 if r%2 else 0);y=.62+.80*r*.86
                if abs(x)>.95 or (f==0 and y<2.05 and abs(x)<.9):continue
                g=(f*7+r*3+c)%4==0;m.tube([M@V3(x+.30*math.sin(TAU*i/6),y+.30*math.cos(TAU*i/6),ap+.02) for i in range(7)],.050,5,WX(0xf4cc60),angle=30)
                ob=m.mesh([M@V3(x+.27*math.sin(TAU*i/6),y+.27*math.cos(TAU*i/6),ap+.012) for i in range(6)],[tuple(range(5,-1,-1))],flat3(0xffd860 if g else 0x9a6418),ao=0)
                if ob.data.polygons[0].normal.dot(M.to_3x3()@V3(0,0,1))<0:ob.data.flip_normals()
                if g:lit(m,ob)
    for r in range(4):q0=R*(1.18-.27*r);m.loft([hexr(q0*.94,h+.30*r-.04),hexr(q0,h+.30*r+.02),hexr(q0*.97,h+.30*r+.17),hexr(q0*.76,h+.30*(r+1)+.02)],WX(vr(0xc88a28,.06)),angle=22,bevel=.03,segs=1)
    ro(m,[(.42,0),(.40,.12),(.16,.46),(.05,.62),(0,.70)],(0,h+1.16,0),0xf0c050,8,WX(0xf0c050));rn=random.Random(2)
    for i in range(16):
        a=TAU*i/16;q=R*1.14*(math.cos(math.pi/6)/math.cos(((a+TAU/12)%(TAU/6))-TAU/12) if 0 else .99);L=rn.uniform(.14,.46);lit(m,ro(m,[(.045,0),(.055,-L*.6),(.075,-L*.85),(.05,-L),(0,-L-.02)][::-1],(q*math.sin(a),h+.02,q*math.cos(a)),0xffb020,7,lambda co,n,t:lerp(C(0xe88a10),C(0xffe080),sstep(-.2,.9,n.z*.6+n.y*.4))))
    dor(m,R*math.cos(math.pi/6)+.03,1.50,.88,0x7a4a18,0x5a3410);return m
