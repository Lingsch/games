# What grows and lies about in the home lands (Build 16.41): the same sizes as the shapes in js/world.js, which still stand in further off.
from p_far2 import *
from p_dun import lf
LF=(0x2f8f3e,0x9be05a);BK=(0x4e3220,0xa07448)
def leafy(m,ob):return lit(m,ob,252)
def WM(n,reach=.9,st=.60):m=M_(n);m.reach=reach;m.strength=st;return m
def bole(m,P,r0,r1,c0=BK[0],c1=BK[1],n=12,k=4,roots=5,flare=.9,ridge=.07,ph=0,bands=None):      # a trunk with bark in ridges and roots that spread
    Q=spline([V3(*p) for p in P],k);L=len(Q)-1;up=None;R=[]
    for i,p in enumerate(Q):
        t=(Q[min(i+1,L)]-Q[max(0,i-1)]).normalized();up=up or V3(0,0,1);up=(up-t*up.dot(t)).normalized();sd=t.cross(up);u=i/L;f=flare*max(0,1-u*5.5)**2;R.append([p+(up*math.cos(TAU*j/n)+sd*math.sin(TAU*j/n))*lerp(r0,r1,u)*(1+(ridge if j%2 else -ridge)+f*(.55+.75*max(0,math.cos(roots*TAU*j/n+ph)))) for j in range(n)])
    return m.loft(R,lambda co,nn,t:(bands(co,nn) if bands else lerp(C(c0),C(c1),sstep(-.7,.9,nn.z*.35+nn.y*.4+nn.x*-.2+.22))*(1.08 if t%2 else .84)*(1+.16*noise(V3(co.x*4,co.y*1.3,co.z*4),1))),angle=62)
def mass(m,B,c0,c1,cards=34,L=.40,W=.15,seed=1,sq=.80,seg=13,rows=8,bump=.10,lo=None,hi=None,droop=0):      # the leaves: soft lumps, and single leaves standing off them all over
    rn=random.Random(seed);lo=min(b[1]-b[3]*sq for b in B) if lo is None else lo;hi=max(b[1]+b[3]*sq for b in B) if hi is None else hi;c0,c1=C(c0),C(c1)
    P=lambda co,n,t:lerp(c0,c1,min(1,max(0,.62*sstep(-.75,.95,n.y)+.38*sstep(lo,hi,co.y))))*(1+.13*noise(co,1.6))
    for i,b in enumerate(B):
        x,y,z,s=b[:4];q=b[4] if len(b)>4 else sq;sg,rw=(seg,rows) if s>B[0][3]*.85 else (seg-2,rows-2)
        leafy(m,m.lathe([(s*math.sin(math.pi*j/rw),-s*q*math.cos(math.pi*j/rw)) for j in range(rw+1)],sg,P,M=TR(x,y,z),deform=lambda v,a,i=i,s=s:v*(1+bump*math.sin(a*3+v.y/s*2.6+i*1.7+seed)+bump*.6*math.sin(a*5-v.y/s*4+seed+i)),angle=75))
        V=[];F=[];K=[]
        for j in range(int(cards*s*s/(B[0][3]**2)*1.0)+5):
            yy=1-2*(j+.5)/(int(cards*s*s/(B[0][3]**2))+5);a=j*2.39996+i;h=math.sqrt(max(0,1-yy*yy));n=V3(h*math.sin(a),yy,h*math.cos(a));p=V3(x+n.x*s*1.0,y+n.y*s*q*1.0,z+n.z*s*1.0)
            if any(k!=i and ((p.x-o[0])**2+((p.y-o[1])/(o[4] if len(o)>4 else sq))**2+(p.z-o[2])**2)<(o[3]*.93)**2 for k,o in enumerate(B)) or yy<-.80:continue
            for w in range(2):
                t=V3(rn.uniform(-1,1),rn.uniform(-1,.35)-droop,rn.uniform(-1,1));t=(t-n*t.dot(n)).normalized();d=(t*.92+n*rn.uniform(.18,.62)).normalized();sd=d.cross(n).normalized();l=L*rn.uniform(.75,1.2);wd_=W*rn.uniform(.8,1.15);o=len(V);V+=[p-d*l*.15,p+d*l*.36+sd*wd_-n*wd_*.30,p+d*l,p+d*l*.36-sd*wd_-n*wd_*.30];br=rn.uniform(.86,1.20)*(1 if yy>-.2 else .85);F+=[(o,o+1,o+2),(o,o+2,o+3)];K+=[(br,yy)]*2
        if V:
            me=raw(m,V,F,lambda co,nn,t,K=K:lerp(c0,c1,min(1,max(0,.30+.42*sstep(-.8,.9,K[t][1])+.38*sstep(lo,hi,co.y))))*K[t][0]);leafy(m,me)
def raw(m,V,F,paint):       # loose single-sided leaves: keeps each face the way it was made
    T=[(i,q) for i,f in enumerate(F) for q in ([f] if len(f)==3 else [(f[0],f[1],f[2]),(f[0],f[2],f[3])])];F0=F;F=[q for _,q in T];me=bpy.data.meshes.new(m.name);me.from_pydata([tuple(v) for v in V],[],F);me.update();lay=me.attributes.new('tag','INT','FACE');[setattr(lay.data[i],'value',T[i][0]) for i in range(len(F))]
    for p in me.polygons:p.use_smooth=True
    ob=bpy.data.objects.new(m.name,me);bpy.context.collection.objects.link(ob);m.parts.append((ob,paint,None,.25));return ob
def oak(n,th,tr,cr,seed,extra):
    m=WM(n);cy_=th+cr*.55;bole(m,[(0,-.12,0),(.06,th*.35,.03),(-.05,th*.75,0),(.04,th+.5,0)],tr*1.05,tr*.72,ph=seed)
    for a,y,L,u in((.5,.62,1.35,1.25),(2.7,.70,1.30,1.2),(4.5,.56,1.15,1.05),(1.6,.80,.9,1.0)):s,c=math.sin(a+seed),math.cos(a+seed);bole(m,[(0,th*y,0),(L*.45*s,th*y+u*.45,L*.45*c),(L*s,th*y+u,L*c)],tr*.42,tr*.20,n=7,k=2,roots=0,flare=.3)
    B=[(0,cy_,0,cr*.86),(cr*.66,cy_-cr*.26,cr*.24,cr*.60),(-cr*.60,cy_-cr*.20,-cr*.34,cr*.64),(.1,cy_+cr*.46,-cr*.1,cr*.58),(-cr*.16,cy_-cr*.32,cr*.64,cr*.54),(cr*.22,cy_-cr*.34,-cr*.66,cr*.52)]+extra
    mass(m,B,*LF,cards=70,L=.56,W=.15,seed=seed+3)
    return m
def n_oak0():return oak('n_oak0',2.47,.338,2.45,0,[])
def n_oak1():
    m=oak('n_oak1',2.38,.392,2.45,2,[(-1.7,3.55,.9,1.0)]);ro(m,[(.17,-.02),(.19,.03),(.13,.055),(.10,.0),(0,-.05)],(.02,1.35,.42),0x3a2416,12,lambda co,n,t:lerp(C(0x1a0f0a),C(0x8a5e3a),sstep(.05,.16,math.hypot(co.x-.02,co.y-1.35))),RX(math.pi/2-.05));return m
def n_oak2():return oak('n_oak2',3.09,.365,2.62,4,[(1.6,4.0,-.8,1.05),(.5,6.0,.5,.95)])
def pine(n,H,R,tiers,seed,c=((0x17543a,0x4aa85c),(0x1f6440,0x62c068)),y0=1.35):
    m=WM(n,.7);bole(m,[(0,-.12,0),(.02,H*.45,0),(0,H*.92,0)],.27,.05,0x4a2e1e,0x8e6240,n=9,roots=4,flare=.7);rn=random.Random(seed)
    for r in range(tiers):
        u=r/(tiers-1);y=lerp(y0,H*.86,u**.94);q=R*(1-u)**.86*.98+.26;h=(H-y0)/tiers*1.75;k=26 if u<.5 else 20;ph=r*.61+seed;dr=.34*q*.9
        def ring(f,yy,sag,o=0):return [V3(q*f*(1 if i%2 else .70)*(1+.10*math.sin(i*2.7+r+seed))*math.sin(TAU*i/k+ph),yy-(sag if i%2 else sag*.35),q*f*(1 if i%2 else .70)*(1+.10*math.sin(i*2.7+r+seed))*math.cos(TAU*i/k+ph)) for i in range(k)]
        c0=lerp(C(c[0][0]),C(c[1][0]),u);c1=lerp(C(c[0][1]),C(c[1][1]),u)
        leafy(m,m.loft([ring(.24,y+.12,0),ring(.74,y+.02,dr*.45),ring(1.0,y+.03,dr),ring(.66,y+h*.30,dr*.30),ring(.34,y+h*.62,.03),ring(.05,min(H,y+h),0)],lambda co,n,t,c0=c0,c1=c1,y=y,q=q,h=h:lerp(c0,c1,min(1,max(0,.55*sstep(-.4,.75,n.y)+.55*sstep(.45,1.0,math.hypot(co.x,co.z)/q)*(n.y>-.1))))*(1+.12*noise(co,3))*(.62 if n.y<-.25 else 1),angle=38))
    for i in range(4):
        a=i*1.7+seed;yy=y0+.35+i*.62;q=R*.62*(1-i*.14);p=(q*math.sin(a),yy-.42,q*math.cos(a));ro(m,[(0,-.17),(.045,-.12),(.055,0),(.03,.10),(0,.12)],p,0x7a4a2a,7,lambda co,n,t:lerp(C(0x4a2a18),C(0xb07a4a),sstep(-.6,.9,n.y+n.z*.3))*(1.15 if int(co.y*60)%2 else .85))
    return m
def n_pine0():return pine('n_pine0',6.35,1.95,5,0)
def n_pine1():return pine('n_pine1',8.40,1.95,7,1.3)
def n_pine2():return pine('n_pine2',9.25,1.62,8,2.1,((0x174c3c,0x3f9a62),(0x1c5a44,0x58b070)))
def n_birch():
    m=WM('n_birch');bd=lambda co,nn:lerp(C(0x9a948a),C(0xfbf8ee),sstep(-.6,.8,nn.z*.35+nn.y*.3-nn.x*.2+.25))*(.42 if co.y<.12 else 1)
    bole(m,[(0,-.12,0),(.10,1.5,.03),(-.04,3.2,0),(.05,5.2,0)],.165,.06,n=10,k=7,roots=4,flare=.55,ridge=.02,bands=bd)
    for a,y,L,u in((.6,2.6,.9,1.0),(2.9,3.0,.85,.9),(4.8,3.5,.7,.8)):bole(m,[(0,y,0),(L*.5*math.sin(a),y+u*.55,L*.5*math.cos(a)),(L*math.sin(a),y+u,L*math.cos(a))],.055,.025,n=6,k=2,roots=0,flare=.2,ridge=.02,bands=bd)
    mass(m,[(0,4.85,0,1.12,.96),(.78,4.25,.22,.80,.95),(-.68,4.05,-.30,.86,.95),(.12,5.72,-.08,.78,1.0),(-.15,4.0,.72,.62,1.0),(.25,3.75,-.70,.56,1.0)],0x64a83a,0xe2f078,cards=54,L=.34,W=.105,seed=7,droop=.5,bump=.09)
    V=[];F=[];rn=random.Random(3)
    for i in range(26):
        y=.35+i*.155;a=i*2.4+.3*math.sin(i);u=(y+.12)/5.3;cx=lerp(0,.10,min(1,y/1.5)) if y<1.5 else lerp(.10,-.04,(y-1.5)/1.7) if y<3.2 else -.04+(y-3.2)*.045;cz=.03*math.sin(min(1,y/3.2)*math.pi);r=lerp(.165,.06,u)*1.045+(.05 if y<.5 else 0);hw=rn.uniform(.35,.75);hh=rn.uniform(.012,.026);o=len(V)
        for q,v in((-hw,0),(0,-hh),(hw,0),(0,hh)):V.append(V3(cx+r*math.sin(a+q),y+v,cz+r*math.cos(a+q)))
        V.append(V3(cx+r*1.03*math.sin(a),y,cz+r*1.03*math.cos(a)));F+=[(o,o+1,o+4),(o+1,o+2,o+4),(o+2,o+3,o+4),(o+3,o,o+4)]
    raw(m,V,F,lambda co,n,t:C(0x3a3230));return m
def snag(n,H,seed,arms,r0=.40):
    m=WM(n);K=(0x4c4450,0xa89ea8);w=math.sin(seed);bole(m,[(0,-.12,0),(.10*w,H*.25,.05),(-.12*w,H*.55,-.04),(.08*w,H*.80,.05),(.02,H,0)],r0*.80,.055,*K,n=11,k=4,flare=.85,ridge=.09,ph=seed)
    for a,y,L,u,r in arms:
        s,c=math.sin(a),math.cos(a);P=[(0,y,0),(L*.42*s,y+u*.34,L*.42*c),(L*.74*s+.08*c,y+u*.78,L*.74*c-.08*s),(L*s,y+u,L*c)];bole(m,P,r,.018,*K,n=7,k=3,roots=0,flare=.35,ridge=.05);e=V3(*P[1]);bole(m,[tuple(e),(e.x+.30*math.sin(a+1.1),e.y+.24,e.z+.30*math.cos(a+1.1)),(e.x+.46*math.sin(a+.9),e.y+.56,e.z+.46*math.cos(a+.9))],r*.46,.012,*K,n=5,k=2,roots=0,flare=.2,ridge=.02)
    ro(m,[(.12,-.02),(.13,.02),(.09,.04),(.06,-.01),(0,-.04)],(.03*w,H*.34,r0*.62),0x2a2228,10,lambda co,n,t:lerp(C(0x181218),C(0x7a7078),sstep(.0,.05,co.z-r0*.60)),RX(math.pi/2));return m
def n_dead0():return snag('n_dead0',3.95,1.0,((.7,1.65,1.45,1.25,.11),(2.6,2.05,1.25,1.05,.095),(4.4,1.30,1.35,.95,.10),(5.6,2.6,.8,.9,.07),(1.7,2.9,.6,.7,.05)))
def n_dead1():return snag('n_dead1',4.60,4.2,((1.2,1.9,1.5,1.35,.12),(3.4,1.55,1.4,1.0,.11),(5.2,2.5,1.2,1.2,.09),(.2,3.2,.8,.9,.06),(2.4,3.0,.9,.7,.06)),.42)
def strand(m,P,w,c0,c1,k=7):       # a hanging ribbon of leaves, seen from both sides
    Q=spline([V3(*p) for p in P],2);n=len(Q)-1;V=[];F=[]
    for f in(1,-1):
        o=len(V)
        for i,p in enumerate(Q):
            u=i/n;t=(Q[min(i+1,n)]-Q[max(0,i-1)]).normalized();sd=t.cross(V3(p.x,0,p.z).normalized()).normalized();ww=w*(1 if i%2 else .50)*(1-.55*u*u)*(0 if i==n else 1);V+=[p+sd*ww+V3(p.x,0,p.z).normalized()*.004*f,p-sd*ww+V3(p.x,0,p.z).normalized()*.004*f]
        for i in range(n):a=o+i*2;F.append((a,a+1,a+3,a+2) if f>0 else (a+1,a,a+2,a+3))
    return leafy(m,raw(m,V,F,lambda co,nn,t:lerp(C(c0),C(c1),sstep(P[-1][1]-.2,P[0][1]+.3,co.y))*(1.10 if (t%n)%2 else .94)*(1 if t<n else .8)))
def n_willow():
    m=WM('n_willow');bole(m,[(0,-.12,0),(.12,1.0,.05),(-.06,2.2,0),(.03,3.3,0)],.40,.27,0x46382a,0x8c7850,n=14,roots=5,flare=1.0,ridge=.10)
    for a,L in((.4,1.5),(2.4,1.6),(4.3,1.4),(5.6,1.2)):bole(m,[(0,2.5,0),(L*.5*math.sin(a),3.4,L*.5*math.cos(a)),(L*math.sin(a),3.95,L*math.cos(a))],.17,.07,0x46382a,0x8c7850,n=7,k=2,roots=0,flare=.3)
    mass(m,[(0,4.35,0,1.95,.72),(1.35,3.95,.4,1.30,.70),(-1.25,4.0,.55,1.32,.70),(.15,3.95,-1.40,1.28,.70),(-.2,3.9,1.45,1.18,.70),(.3,5.15,.1,1.05,.74)],0x4f9450,0xc0e884,cards=58,L=.42,W=.10,seed=11,droop=1.1)
    rn=random.Random(5)
    for i in range(46):
        a=i*2.39996;q=1.75+1.0*((i*7)%10)/10;top=3.75+.35*math.cos(q)-(q-1.75)*.35;bot=rn.uniform(.75,1.75);s,c=math.sin(a),math.cos(a);o=.22;strand(m,[(q*.86*s,top+.25,q*.86*c),((q+o)*s,top-.35,(q+o)*c),((q+o*.9)*s,(top+bot)/2,(q+o*.9)*c),((q+o*.3)*s,bot,(q+o*.3)*c)],.13,0x5a9e54,0xa8d878)
    return m
def n_apple():
    m=WM('n_apple');bole(m,[(0,-.12,0),(.07,.45,.02),(-.03,.95,0),(.05,1.45,0)],.20,.14,n=11,roots=5,flare=.8,ph=1)
    for a,L in((.8,.75),(3.0,.7),(5.0,.6)):bole(m,[(0,1.0,0),(L*.5*math.sin(a),1.32,L*.5*math.cos(a)),(L*math.sin(a),1.62,L*math.cos(a))],.085,.04,n=6,k=2,roots=0,flare=.3)
    B=[(0,2.12,0,1.12,.86),(.68,1.86,.24,.76,.86),(-.62,1.92,-.24,.80,.86),(-.10,1.80,.66,.66,.86),(.15,1.82,-.68,.66,.86)];mass(m,B,0x3f9a3e,0xa8e858,cards=56,L=.32,W=.11,seed=4);rn=random.Random(8);k=0
    for j in range(60):
        b=B[j%5];a=j*2.39996;yy=rn.uniform(-.55,.55);h=math.sqrt(1-yy*yy);p=V3(b[0]+b[3]*1.02*h*math.sin(a),b[1]+b[3]*b[4]*1.0*yy-.03,b[2]+b[3]*1.02*h*math.cos(a))
        if any(o is not b and ((p.x-o[0])**2+((p.y-o[1])/.86)**2+(p.z-o[2])**2)<(o[3]*1.0)**2 for o in B):continue
        lit(m,m.lathe([(.0,-.085),(.055,-.080),(.092,-.02),(.088,.04),(.045,.075),(.0,.058)],8,lambda co,n,t:lerp(C(0x9a1a18),C(0xff5a3a),sstep(-.6,.9,n.y*.7+n.z*.3)),M=TR(*p),angle=70),252);leafy(m,m.tube([p+V3(0,.05,0),p+V3(.01,.13,0)],.008,3,flat3(0x5a3a22),angle=80));k+=1
        if k>=14:break
    return m
def bush(n,c,seed,B):m=WM(n,.4);mass(m,B,*c,cards=30,L=.25,W=.085,seed=seed,seg=12,rows=8,bump=.12);[tb(m,[(0,-.05,0),(.16*math.sin(a),.14,.16*math.cos(a)),(.34*math.sin(a),.30,.34*math.cos(a))],.022,0x5a3e28,5,2) for a in(.4,2.2,4.3)];return m
def n_bush0():return bush('n_bush0',(0x3f9a3e,0xa8e858),1,[(0,.46,0,.70,.80),(.52,.36,.20,.48,.80),(-.47,.38,-.15,.53,.80),(.06,.30,.52,.38,.80)])
def n_bush1():
    m=bush('n_bush1',(0x2a7440,0x74c854),5,[(0,.50,0,.68,.82),(.46,.38,-.24,.50,.80),(-.44,.36,.22,.50,.80),(-.12,.28,-.50,.40,.80)])
    for i in range(9):
        a=i*2.4;b=[(0,.50,0,.68),(.46,.38,-.24,.50),(-.44,.36,.22,.50)][i%3];y=.35+.5*((i*5)%7)/7;h=math.sqrt(1-y*y);p=V3(b[0]+b[3]*1.03*h*math.sin(a),b[1]+b[3]*.84*y,b[2]+b[3]*1.03*h*math.cos(a));d=V3(h*math.sin(a),y,h*math.cos(a))
        for q in range(5):e=d.orthogonal().normalized();e.rotate(__import__('mathutils').Quaternion(d,TAU*q/5));f=d.cross(e);V=[p+d*.02,p+e*.045+f*.028+d*.03,p+e*.085+d*.045,p+e*.045-f*.028+d*.03];leafy(m,raw(m,V,[(0,1,2),(0,2,3)] if (V[1]-V[0]).cross(V[2]-V[0]).dot(d)>0 else [(0,2,1),(0,3,2)],lambda co,n,t:C(0xfff6f0)))
        leafy(m,m.lathe([(0,-.018),(.020,0),(0,.018)],5,flat3(0xf8d048),M=TR(*(p+d*.03)),angle=80))
    return m
def n_heather():
    m=WM('n_heather',.3);rn=random.Random(3);mass(m,[(0,.10,0,.42,.45),(.40,.08,.12,.32,.5),(-.36,.08,.20,.33,.5),(.06,.08,-.42,.32,.5),(-.30,.07,-.26,.28,.5)],0x3a5230,0x8aa050,cards=10,L=.14,W=.035,seed=2,seg=10,rows=6)
    for i in range(58):
        a=i*2.39996;q=.08+.68*math.sqrt(i/58);x,z=q*math.sin(a),q*math.cos(a);h=rn.uniform(.24,.42)*(1.1-.35*q);t=rn.uniform(.05,.16);tx,tz=t*math.sin(a),t*math.cos(a);y0=.16*(1-q);V=[V3(x+.019*math.sin(b),y0+h*.30,z+.019*math.cos(b)) for b in(a,a+2.1,a+4.2)]+[V3(x+tx*.6+.024*math.sin(b),y0+h*.62,z+tz*.6+.024*math.cos(b)) for b in(a+1,a+3.1,a+5.2)]+[V3(x+tx,y0+h,z+tz),V3(x,y0,z)];F=[(0,1,4,3),(1,2,5,4),(2,0,3,5),(3,4,6),(4,5,6),(5,3,6),(1,0,7),(2,1,7),(0,2,7)];k=rn.uniform(.85,1.2)
        leafy(m,m.mesh(V,F,lambda co,n,t,k=k,y0=y0,h=h:lerp(C(0x5a7a3a),lerp(C(0x9a4aa0),C(0xf4aae6),sstep(y0+h*.45,y0+h,co.y)),sstep(y0+h*.12,y0+h*.36,co.y))*k*(.8+.3*max(0,n.y)),angle=80,ao=.5))
    return m
def n_scrub():
    m=WM('n_scrub',.3);rn=random.Random(6)
    for i in range(16):
        a=i*2.39996;q=.62*math.sqrt((i+.5)/16);H=rn.uniform(.38,.62)*(1.05-.35*q);P=[(q*.15*math.sin(a),-.03,q*.15*math.cos(a)),(q*.6*math.sin(a),H*.5,q*.6*math.cos(a)),(q*1.05*math.sin(a),H,q*1.05*math.cos(a))];tb(m,P,.013,0x7a6248,4,2);e=V3(*P[2])
        for j in range(9):
            b=j*2.4+i;u=.30+.70*j/8;p=V3(*P[1]).lerp(e,u*1.0) if u>.4 else V3(*P[1]);d=V3(math.sin(b)*.8+math.sin(a)*.4,rn.uniform(.35,1.0),math.cos(b)*.8+math.cos(a)*.4).normalized();sd=d.cross(V3(0,1,0)).normalized();l=rn.uniform(.10,.17);k=rn.uniform(.85,1.2);V=[p,p+d*l*.55+sd*.028,p+d*l,p+d*l*.55-sd*.028];leafy(m,raw(m,V+[v-V3(0,.002,0) for v in V],[(0,1,2),(0,2,3),(4,6,5),(4,7,6)],lambda co,n,t,k=k:lerp(C(0x7a8450),C(0xdcdc9c),sstep(.1,.6,co.y))*k*(1 if t<2 else .75)))
    return m
def frond(m,a,L,up,w,c0,c1,k=11,base=(0,.05,0),tilt=0):       # an arching feather of leaf, notched along both edges
    M=TR(*base)@RY(a);Q=[V3(0,up*math.sin(u*2.35)-.42*L*u*u*u,L*math.sin(u*1.45)/math.sin(1.45)*.98) for u in[j/(k-1) for j in range(k)]];V=[];F=[]
    for f in(1,-1):
        o=len(V)
        for j,c in enumerate(Q):u=j/(k-1);ww=w*math.sin(math.pi*min(1,.14+u*.86))*(1 if j%2 else .48)*(0 if j==k-1 else 1);z=.10*L*(j%2);V+=[M@(c+V3(-ww,-ww*.42-.002*(f<0),z)),M@(c+V3(0,.016-.004*(f<0),0)),M@(c+V3(ww,-ww*.42-.002*(f<0),z))]
        for j in range(k-1):
            for s in(0,1):q=o+j*3+s;F.append((q,q+3,q+4,q+1) if f>0 else (q+1,q+4,q+3,q))
    n=len(F)//2;return leafy(m,raw(m,V,F,lambda co,nn,t:lerp(C(c0),C(c1),min(1,max(0,.15+.75*sstep(0,L,math.hypot(co.x-base[0],co.z-base[2])))))*(1 if t<n else .66)*(1.08 if (t//2)%2 else .94)))
def n_fern():
    m=WM('n_fern',.3);[frond(m,i*TAU/11+.2*(i%3),(1.08,.86,.98)[i%3],(.62,.86,.50)[i%3],.155,0x246a34,0x92e064) for i in range(11)]
    for i in range(4):a=i*1.6+.3;tb(m,[(0,0,0),(.05*math.sin(a),.24,.05*math.cos(a)),(.10*math.sin(a),.42,.10*math.cos(a)),(.15*math.sin(a),.44,.15*math.cos(a)),(.14*math.sin(a),.38,.14*math.cos(a))],.013,0x7ab84a,5,3,flat3(0x8ac858))
    return m
def n_reeds():
    m=WM('n_reeds',.3);rn=random.Random(4)
    for i in range(22):
        a=i*2.4;q=.085*math.sqrt(i);x,z=q*math.sin(a),q*math.cos(a);H=rn.uniform(.85,1.62);b=rn.random()*TAU;cx,cz=math.cos(b),-math.sin(b);bd=rn.uniform(.10,.34);V=[];F=[]
        for f in(1,-1):
            o=len(V)
            for u,w in((0,.022),(.4,.028),(.75,.020),(1,0)):V+=[V3(x+s*w*cx+bd*u*u*math.sin(a),H*(u-.12*u**4)-.2*(u==0),z+s*w*cz+bd*u*u*math.cos(a)) for s in(-1,1)]
            for j in range(3):g=o+j*2;F.append((g,g+1,g+3,g+2) if f>0 else (g+1,g,g+2,g+3))
        k=rn.uniform(.85,1.15);leafy(m,raw(m,V,F,lambda co,n,t,k=k:lerp(C(0x3f7034),C(0xc4e078),sstep(0,1.4,co.y))*k))
    for i in range(6):a=i*1.35+.4;x,z=.22*math.sin(a),.22*math.cos(a);H=1.36+.13*(i%3);leafy(m,m.tube([V3(x,-.2,z),V3(x*1.2,H,z*1.2)],.011,5,flat3(0x9aa858),angle=60));leafy(m,ro(m,[(0,0),(.036,.02),(.040,.22),(.032,.26),(.006,.27),(.004,.37),(0,.37)],(x*1.2,H-.26,z*1.2),0x6a4022,7))
    return m
def stone(m,p,s,c,seed,R=None,seg=11,rows=7,k=.24,f=1.9,mossy=None,band=None):       # a boulder: worn faces, light on top, dark at the foot, moss where it is asked for
    rn=random.Random(seed);o=V3(rn.uniform(-9,9),rn.uniform(-9,9),rn.uniform(-9,9));c0,c1=C(c[0]),C(c[1]);cuts=[(V3(rn.uniform(-1,1),rn.uniform(-.2,1),rn.uniform(-1,1)).normalized(),rn.uniform(.70,.92)) for _ in range(7)]
    def D(v,a):
        d=V3(v.x/s[0],v.y/s[1],v.z/s[2]);n=d.normalized() if d.length>1e-6 else V3(0,1,0);q=1+k*noise(n*f+o,1)
        for w,h in cuts:
            e=n.dot(w)*q
            if e>h:q*=h/e
        return V3(n.x*q*s[0],n.y*q*s[1],n.z*q*s[2])
    def P(co,n,t):
        q=lerp(c0,c1,sstep(-.75,.95,n.y*.75+n.z*.22-n.x*.12))*(1+.12*noise(co,2.2))
        if band:q=band(co,n,q)
        if mossy:g=sstep(.45,.85,n.y+.35*noise(co,1.7));q=lerp(q,lerp(C(mossy[0]),C(mossy[1]),sstep(.2,1,n.y))*(1+.18*noise(co,6)),g)
        return q
    return m.lathe([(math.sin(math.pi*i/rows)*s[0],-math.cos(math.pi*i/rows)*s[1]) for i in range(rows+1)],seg,P,M=TR(*p)@(R or I4),deform=D,angle=34)
def tuftg(m,x,z,s,seed,c0=0x4a8a34,c1=0xb0e468,n=6,y=0):      # a little grass at the foot of something
    rn=random.Random(seed);V=[];F=[]
    for i in range(n):
        a=i*2.4+seed;h=s*rn.uniform(.7,1.15);l=s*rn.uniform(.25,.6);b=a+1.57;w=.085*s;px,pz=x+.10*s*math.sin(a),z+.10*s*math.cos(a);o=len(V);V+=[V3(px-w*math.sin(b),y-.04,pz-w*math.cos(b)),V3(px+w*math.sin(b),y-.04,pz+w*math.cos(b)),V3(px+l*math.sin(a),y+h,pz+l*math.cos(a))];F+=[(o,o+1,o+2),(o+1,o,o+2)]
    leafy(m,raw(m,V,F,lambda co,nn,t:lerp(C(c0),C(c1),sstep(y,y+s,co.y))*(1 if t%2 else .86)))
GR=(0x6e7486,0xd2d6e2);MO=(0x4c6e38,0x98ba62)
def rocks(n,L,tufts,c=GR,mo=MO,**k):
    m=WM(n,.45,.62)
    for i,(x,y,z,a,b,d,ry,rz) in enumerate(L):stone(m,(x,y,z),(a,b,d),c,hash(n)%1 or i*3+len(n)+ord(n[-1])*7,RY(ry)@RZ(rz),11 if i==0 else 8,7 if i==0 else 5,mossy=mo if i==0 else None,**k)
    for i,(x,z,s) in enumerate(tufts):tuftg(m,x,z,s,i+ord(n[-1]))
    return m
def n_rock0():return rocks('n_rock0',[(0,.42,0,1.22,.98,.80,.1,.12),(.95,.10,.42,.42,.36,.36,.7,.1),(-.85,.06,.40,.34,.28,.30,1.4,0),(.35,.04,.80,.20,.16,.18,.3,0)],[(1.05,-.12,.34),(-.62,.72,.30),(-1.15,-.20,.26)])
def n_rock1():return rocks('n_rock1',[(0,.34,0,1.18,.66,1.12,.6,-.08),(-.72,.20,.62,.55,.42,.46,1.1,.2),(.86,.08,.52,.32,.26,.30,.2,0),(.55,.05,-.90,.26,.20,.24,2,0)],[(.98,.10,.32),(-.30,1.12,.34),(-1.18,.05,.26)])
def n_rock2():return rocks('n_rock2',[(0,.48,0,1.10,1.06,.86,.3,.30),(.74,.26,.10,.58,.62,.56,1.2,-.3),(-.80,.08,.40,.36,.30,.34,.4,0),(-.30,.05,.82,.24,.18,.20,1.7,0)],[(1.20,.30,.30),(-.95,-.10,.30),(.40,.86,.28)])
def searock(n,s,seed):
    m=WM(n,.45,.62);bd=lambda co,n_,q:lerp(lerp(q,C(0xf2f0e6)*(1+.05*noise(co,5)),sstep(.80*s,.98*s,co.y+.10*noise(co,2.5))*sstep(.1,.6,n_.y)),lerp(C(0x22382e),C(0x55784a),sstep(-.3,.8,n_.y)),1-sstep(.10*s,.30*s,co.y+.07*noise(co,4)))
    for i,(x,y,z,a,b,d,ry,rz) in enumerate(((0,.48,0,1.18,.80,1.02,.2,.1),(.92,.16,.30,.52,.44,.50,1,0),(-.88,.12,.46,.46,.36,.42,2,.1),(-.55,.10,-.78,.40,.32,.40,.5,0))):stone(m,(x*s,y*s,z*s),(a*s,b*s,d*s),(0x4a5058,0xc4cacc),seed+i*5,RY(ry)@RZ(rz),12 if i==0 else 9,8 if i==0 else 6,band=bd)
    rn=random.Random(seed)
    for i in range(14):
        a=i*2.4;q=rn.uniform(.95,1.12)*s;y=rn.uniform(.16,.36)*s;ro(m,[(.050,-.02),(.042,.02),(.018,.045),(.012,.035),(0,.03)],(q*math.sin(a),y,q*.92*math.cos(a)),0xd8d0c0,6,None,V3(0,1,0).rotation_difference(V3(math.sin(a),.35,math.cos(a)).normalized()).to_matrix().to_4x4())
    for i in range(9):a=i*2.4+1;x,z=1.22*s*math.sin(a),1.08*s*math.cos(a);leafy(m,raw(m,[V3(x*.94-.06*math.cos(a),.24*s,z*.94+.06*math.sin(a)),V3(x*.94+.06*math.cos(a),.24*s,z*.94-.06*math.sin(a)),V3(x*1.12+.09*math.cos(a),.02,z*1.12-.09*math.sin(a)),V3(x*1.16,-.03,z*1.16),V3(x*1.12-.09*math.cos(a),.02,z*1.12+.09*math.sin(a))],[(0,2,1),(0,4,2),(4,3,2),(0,1,2),(0,2,4),(4,2,3)],lambda co,n_,t:lerp(C(0x2a4a28),C(0x7a9a3a),sstep(.25*s,0,co.y))))
    return m
def n_searock0():return searock('n_searock0',1,11)
def n_searock1():return searock('n_searock1',1.5,27)
def strat(cols=(0x8a3e28,0xc8683e,0xe0946a,0xf0b88a,0xb4583a),f=3.4):       # red rock laid down in bands
    K=[C(c) for c in cols]
    def B(co,n,q):u=co.y*f+.35*noise(co,.7);i=int(math.floor(u));w=u-i;c=lerp(K[i%len(K)],K[(i+1)%len(K)],sstep(.78,.96,w));return c*lerp(.60,1.16,sstep(-.75,.95,n.y*.75+n.z*.22-n.x*.12))*(1+.09*noise(co,3))
    return B
def redrock(n,L,seed):
    m=WM(n,.45,.62);[stone(m,(x,y,z),(a,b,d),(0xa0543a,0xe0926a),seed+i*3,RY(ry)@RZ(rz),12 if i==0 else 8,9 if i==0 else 5,band=strat(),k=.20) for i,(x,y,z,a,b,d,ry,rz) in enumerate(L)];[tuftg(m,x,z,.30,i+seed,0xa08a4a,0xe8d890,5) for i,(x,z) in enumerate(((1.35,.2),(-.9,.95)))];return m
def n_redrock0():return redrock('n_redrock0',[(0,.42,0,1.45,.86,1.10,.2,.06),(1.05,.12,.55,.50,.38,.42,1,0),(-1.10,.08,.50,.38,.28,.34,2,0),(.10,.05,1.05,.24,.18,.22,0,0)],5)
def n_redrock1():return redrock('n_redrock1',[(0,.60,0,1.20,1.16,1.05,.7,-.10),(-.95,.20,.38,.60,.52,.55,1.7,.1),(.92,.10,.62,.40,.32,.38,.3,0),(.62,.06,-.85,.30,.22,.28,1,0)],15)
def n_hoodoo():
    m=WM('n_hoodoo',.8,.62);y=0
    for i,(w,h) in enumerate(((2.2,2.4),(1.62,2.6),(1.85,2.0),(1.22,2.2),(1.95,1.15))):stone(m,(.12*math.sin(i*2),y+h/2,.10*math.cos(i*1.7)),(w,h*.64,w*.92),(0xa0543a,0xe8a070),i*7+3,RY(i*1.3),14,9,k=.10,band=strat(f=2.3),f=1.4);y+=h*.86
    for i,(x,z,s) in enumerate(((2.3,.9,.55),(-2.1,1.0,.65),(1.0,-2.3,.5),(-.4,2.4,.4))):stone(m,(x,s*.25,z),(s,s*.7,s*.85),(0xa0543a,0xe0926a),40+i,None,8,5,band=strat())
    return m
def ringsd(m,M,r,seg=14):      # the cut face of a log
    m.lathe([(0,.012),(r*.22,.010),(r*.24,.012),(r*.45,.010),(r*.47,.012),(r*.68,.010),(r*.70,.012),(r*.90,.006),(r*.98,-.004)],seg,lambda co,n,t:(C(0xc89a5c) if (t:=int(((M.inverted()@co).xz.length)/r*8.6))%2 else C(0xf0d49c))*lerp(.8,1.06,sstep(-.5,.9,n.y+n.z*.4)),M=M,caps=False,angle=80)
def n_stump():
    m=WM('n_stump',.3);bole(m,[(0,-.10,0),(.0,.12,0),(.0,.30,0),(.01,.50,0)],.47,.40,n=16,k=3,roots=5,flare=.55,ridge=.05);ringsd(m,TR(.01,.497,0),.435,18)
    m.mesh([V3(.02,.50,.0),V3(.42,.50,.08),V3(.40,.30,.12),V3(.38,.50,-.12)],[(0,1,2),(0,2,3),(1,3,2),(0,3,1)],flat3(0xd8a868),angle=20)
    for x,z,s in((-.42,.24,1),(-.50,.12,.75),(-.36,.36,.65)):ro(m,[(0,-.02),(.022*s,-.02),(.018*s,.10*s)],(x,0,z),0xf0e4d0,6);ro(m,[(0,.08*s),(.060*s,.085*s),(.066*s,.105*s),(.045*s,.140*s),(0,.155*s)],(x,0,z),0,8,lambda co,n,t:C(0xc84a30)*lerp(.6,1.3,sstep(-.4,.9,n.y)))
    tuftg(m,.50,.22,.26,3);tuftg(m,.10,-.52,.24,5);return m
def n_log():
    m=WM('n_log',.3);R0=RZ(-math.pi/2);bole(m,[(-1.28,.29,0),(-.5,.31,.02),(.4,.30,-.02),(1.28,.28,0)],.335,.30,n=14,k=3,roots=0,flare=.0,ridge=.045);ringsd(m,TR(1.28,.28,0)@RZ(-math.pi/2),.30);ringsd(m,TR(-1.28,.29,0)@RZ(math.pi/2),.33)
    for x,a,L,r in((.55,.5,.42,.075),(-.45,-.7,.30,.060)):bole(m,[(x,.34,0),(x+.05,.34+L*.6*math.cos(a),L*.6*math.sin(a)),(x+.12,.34+L*math.cos(a),L*math.sin(a))],r,r*.6,n=7,k=2,roots=0,flare=.4,ridge=.03)
    m.lathe([(0,.02),(.55,.0),(.70,-.03),(.66,-.10)],14,lambda co,n,t:lerp(C(MO[0]),C(MO[1]),sstep(0,1,n.y))*(1+.2*noise(co,7)),M=TR(-.35,.60,0)@Matrix.Diagonal((1,1,.36,1)),deform=lambda v,a:V3(v.x*(1+.16*math.sin(a*4)),v.y-.9*(v.z*.36)**2*3,v.z*(1+.12*math.sin(a*5))),angle=70)
    for x,y,s in((.15,.34,1),(.32,.28,.8),(.02,.24,.7)):m.lathe([(0,.0),(.10*s,.0),(.115*s,.018),(.09*s,.045*s),(0,.055*s)],10,lambda co,n,t:lerp(C(0xa8683a),C(0xf4d8a0),sstep(-.5,.9,n.y)),M=TR(x,y,.30),deform=lambda v,a:V3(v.x,v.y,max(-.02,v.z)),angle=60)
    tuftg(m,.85,.36,.28,2);tuftg(m,-.95,-.36,.26,4);return m
def n_drift():
    m=WM('n_drift',.3);K=(0x8a8072,0xf0e8d8);bole(m,[(-1.28,.10,.02),(-.6,.20,-.06),(.1,.16,.05),(.7,.24,-.02),(1.28,.42,.03)],.17,.075,*K,n=11,k=4,roots=0,flare=.0,ridge=.09)
    for P,r in(([(.35,.2,0),(.55,.48,.16),(.88,.64,.24)],.07),([(-.45,.18,0),(-.62,.40,-.18),(-.60,.62,-.30)],.06),([(.75,.26,0),(1.0,.30,-.20),(1.22,.20,-.30)],.05),([(-1.2,.12,0),(-1.36,.26,.12),(-1.30,.42,.20)],.05)):bole(m,P,r,.014,*K,n=7,k=3,roots=0,flare=.3,ridge=.05)
    stone(m,(-.15,.02,.32),(.16,.10,.13),GR,3,None,7,4);ro(m,[(0,-.01),(.07,.0),(.05,.035),(0,.05)],(.62,.0,.36),0xf0b8a0,8);return m
def n_hay():
    m=WM('n_hay',.5);ST=(0xa87c28,0xf4dc80);rn=random.Random(2)
    m.lathe([(0,-.08),(1.18,-.08),(1.28,.30),(1.24,.75),(1.02,1.22),(.66,1.62),(.28,1.86),(0,1.95)],20,lambda co,n,t:lerp(C(ST[0]),C(ST[1]),sstep(-.6,.95,n.y*.8+n.z*.25))*(1.0+.16*math.sin(math.atan2(co.x,co.z)*23+co.y*5)+.10*noise(co,5)),deform=lambda v,a:v*(1+.045*math.sin(a*6+v.y*3)+.03*math.sin(a*11)),angle=55)
    V=[];F=[]
    for i in range(110):
        u=rn.random();y=.05+1.75*u;a=i*2.39996;q=1.27*math.sqrt(max(.02,1-(max(0,y-.35)/1.62)**2));d=V3(math.sin(a)*.55,-.75,math.cos(a)*.55)+V3(rn.uniform(-.5,.5),0,rn.uniform(-.5,.5));d.normalize();p=V3(q*math.sin(a),y,q*math.cos(a));L=rn.uniform(.22,.42);n=V3(math.sin(a),.4,math.cos(a)).normalized();s=d.cross(n).normalized()*.022;o=len(V);V+=[p-s,p+s,p+d*L+n*.10];F+=[(o,o+1,o+2)] if (V[o+1]-V[o]).cross(V[o+2]-V[o]).dot(n)>0 else [(o,o+2,o+1)]
    raw(m,V,F,lambda co,n,t:C(ST[1])*(.78+.4*((t*7)%5)/5));return m
def n_menhir():
    m=WM('n_menhir',.5,.62);G0=(0x666c7a,0xc6cbd6);seg=12;rn=random.Random(4);R=[]
    for y,w,d,ox in((-.25,.50,.34,0),(.25,.52,.35,.01),(.9,.49,.32,.03),(1.6,.46,.30,.02),(2.3,.44,.28,.06),(2.85,.37,.25,.08),(3.2,.24,.18,.10),(3.32,.08,.07,.12)):R.append([V3(ox+w*math.copysign(abs(math.sin(TAU*j/seg))**.72,math.sin(TAU*j/seg))*(1+rn.uniform(-.06,.06)),y+rn.uniform(-.05,.05)*(y>0),.02*y+d*math.copysign(abs(math.cos(TAU*j/seg))**.72,math.cos(TAU*j/seg))*(1+rn.uniform(-.07,.07))) for j in range(seg)])
    m.loft(R,lambda co,n,t:lerp(lerp(C(G0[0]),C(G0[1]),sstep(-.75,.95,n.y*.6+n.z*.35-n.x*.2+.1))*(1+.13*noise(co,2.4)),C(0xd8d08a),.55*sstep(.32,.5,noise(co,3.1))),angle=32)
    for y,r in((2.28,.20),(1.55,.24),(.86,.20)):                       # three rings cut in its face, one within another
        P=[V3(.05+u*.30*r*math.cos(u*TAU*2.4),y+u*r*.95*math.sin(u*TAU*2.4),0) for u in[i/26 for i in range(27)]];P=[V3(p.x+.02+(p.x-.05)*2.2,p.y,.355+.018*(1 if 0 else 0)-.022*(p.y-.9)*0) for p in P];z=.335+.02*y-(.02 if y>2 else 0);m.tube([V3(p.x,p.y,z) for p in P],.016,4,lambda co,n,t:C(0x464c5a),angle=80,ao=.3)
    for i,(x,z,s) in enumerate(((.60,.30,.36),(-.58,.24,.32),(.10,-.48,.30),(-.30,.50,.26))):tuftg(m,x,z,s,i+3)
    stone(m,(.62,.02,-.10),(.26,.20,.22),GR,8,None,8,5);stone(m,(-.52,.02,-.22),(.20,.15,.18),GR,9,None,7,4);return m
def n_spine():
    m=WM('n_spine',.5);K=(0x2f6a42,0x8cc878);ribbed(m,[(0,-.12,0),(.03,1.6,0),(-.02,3.0,0),(0,4.52,0)],.345,10,*K,k=4);ribbed(m,[(.22,1.62,0),(.72,1.72,.02),(.88,2.05,.02),(.86,3.25,.02)],.205,8,*K,k=4);ribbed(m,[(-.22,2.22,0),(-.70,2.32,0),(-.88,2.62,0),(-.86,3.45,0)],.195,8,*K,k=4);rn=random.Random(2)
    for (x,y),r in(((0,4.52),.10),((.86,3.25),.07),((-.86,3.45),.07)):
        for q in range(7):a=TAU*q/7;leafy(m,raw(m,[V3(x+r*.3*math.sin(a),y-.02,r*.3*math.cos(a)),V3(x+r*1.1*math.sin(a+.35),y+.09,r*1.1*math.cos(a+.35)),V3(x+r*2.1*math.sin(a),y+.13,r*2.1*math.cos(a)),V3(x+r*1.1*math.sin(a-.35),y+.09,r*1.1*math.cos(a-.35))],[(0,1,2),(0,2,3),(0,2,1),(0,3,2)],lambda co,n,t,y=y:lerp(C(0xe8502a),C(0xffc860),sstep(y,y+.14,co.y))))
    V=[];F=[]
    for i in range(120):
        c=(0,0,.345,.25,4.2) if i%2 else ((.87,.02,.205,2.1,3.1) if i%4 else (-.87,0,.195,2.65,3.3));a=round(rn.random()*(10 if i%2 else 8))*TAU/(10 if i%2 else 8);y=rn.uniform(c[3],c[4]);d=V3(math.sin(a),rn.uniform(-.2,.5),math.cos(a));p=V3(c[0]+c[2]*.98*math.sin(a),y,c[1]+c[2]*.98*math.cos(a));s=V3(math.cos(a),0,-math.sin(a))*.012;o=len(V);V+=[p-s,p+s,p+d*.12];F+=[(o,o+1,o+2),(o,o+2,o+1)]
    raw(m,V,F,flat3(0xf4ecc8));stone(m,(.45,.02,.25),(.18,.13,.15),(0xa0543a,0xe0926a),3,None,7,4);tuftg(m,-.40,.28,.26,2,0xa08a4a,0xe8d890,5);return m
def vine(m,x,z,y0,y1,seed):      # a liana with leaves in pairs
    rn=random.Random(seed);Q=spline([V3(x,y0,z),V3(x+rn.uniform(-.15,.15),lerp(y0,y1,.4),z+rn.uniform(-.15,.15)),V3(x+rn.uniform(-.2,.2),y1,z+rn.uniform(-.2,.2))],3);leafy(m,m.tube(Q,.022,4,flat3(0x4a5a2a),angle=80,ao=.3));V=[];F=[]
    for j,p in enumerate(Q[1:]):
        for s in(0,math.pi):a=j*1.3+s+seed;d=V3(math.sin(a),-.65,math.cos(a)).normalized();e=V3(math.cos(a),0,-math.sin(a))*.075;o=len(V);V+=[p,p+d*.13+e,p+d*.30,p+d*.13-e];F+=[(o,o+1,o+2),(o,o+2,o+3),(o,o+2,o+1),(o,o+3,o+2)]
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x3a7a30),C(0x9ad860),sstep(-.6,.8,n.y))*(1 if t%4<2 else .8)))
def jtree(n,H,seed):
    m=WM(n,1.1);K=(0x4a3a28,0x9a865a);bole(m,[(0,-.15,0),(.10,H*.28,.04),(-.08,H*.62,-.04),(.03,H-.2,0)],.46,.30,*K,n=14,k=4,roots=5,flare=.9,ridge=.06,ph=seed)
    for i in range(5):                                                            # its buttresses
        a=i*TAU/5+seed;s,c=math.sin(a),math.cos(a);P=[(.30,1.75),(.42,1.10),(.72,.48),(1.30,-.12),(.20,-.12)];w=.075;V=[V3(q*s+e*w*(1.5 if q>1 else 1)*c,y,q*c-e*w*(1.5 if q>1 else 1)*s) for e in(-1,1) for q,y in P];m.mesh(V,[(4,3,2,1,0),(5,6,7,8,9)]+[(j,j+1,j+6,j+5) for j in range(4)],lambda co,nn,t:lerp(C(K[0]),C(K[1]),sstep(-.6,.9,nn.y*.7+nn.z*.3+.1))*(1+.15*noise(co,3)),angle=50)
    for a,y,L,u in((.4,.72,1.9,1.1),(2.3,.66,1.8,1.2),(4.2,.75,2.0,1.0),(5.4,.80,1.5,1.0)):a+=seed;bole(m,[(0,H*y,0),(L*.5*math.sin(a),H*y+u*.6,L*.5*math.cos(a)),(L*math.sin(a),H*y+u*.95,L*math.cos(a))],.17,.08,*K,n=7,k=2,roots=0,flare=.3)
    B=[(0,H+.05,0,2.15,.46)]+[(1.75*math.sin(a+seed),H-.25-.25*(i%2),1.75*math.cos(a+seed),1.60-.15*(i%3),.46) for i,a in enumerate((.3,1.6,2.8,4.0,5.2))]+[(1.35*math.sin(a+seed+.7),H-1.65,1.35*math.cos(a+seed+.7),1.22,.42) for a in(.4,2.4,4.6)];mass(m,B,0x1c5a2c,0x74c84a,cards=54,L=.62,W=.20,seed=seed+2,droop=.5,seg=13,rows=7)
    for i in range(8):a=i*2.4+seed;q=1.55+.45*(i%3);vine(m,q*math.sin(a),q*math.cos(a),H-1.0-.2*(i%2),H-3.4-.9*((i*3)%4)/4,i+seed)
    for i,(y,a) in enumerate(((H*.42,1.0),(H*.55,3.6),(H*.34,5.2))):
        for q in range(6):b=a+(q-2.5)*.42;d=V3(math.sin(b),.75,math.cos(b)).normalized();p=V3(.36*math.sin(a),y,.36*math.cos(a));e=V3(math.cos(b),0,-math.sin(b))*.05;leafy(m,raw(m,[p-e,p+e,p+d*.40+e*.9,p+d*.62+V3(0,-.10,0),p+d*.40-e*.9],[(0,1,2),(0,2,4),(4,2,3),(0,2,1),(0,4,2),(4,3,2)],lambda co,n,t,q=q:C(0xe8503a) if q in(2,3) else lerp(C(0x2f7a3a),C(0x9ae070),sstep(-.5,.8,n.y))))
    return m
def n_jtree0():return jtree('n_jtree0',7.0,0)
def n_jtree1():return jtree('n_jtree1',9.5,1.4)
def n_palm():
    m=WM('n_palm',.6);Q=spline([V3(0,-.12,0),V3(.10,1.5,.02),V3(.34,3.6,0),V3(.70,6.05,0)],5);N=len(Q)-1;R=[]
    for i,p in enumerate(Q):
        for f,dy in((1.13,0),(.96,.06)):u=i/N;r=(.235-.10*u+.10*max(0,1-u*9))*f;R.append([p+V3(r*math.cos(TAU*j/10),dy*(6.2/N)*1.6,-r*math.sin(TAU*j/10)) for j in range(10)])
    m.loft(R,lambda co,n,t:lerp(C(0x6e5a3a),C(0xc4ac7c),sstep(-.7,.9,n.z*.4+n.y*.5-n.x*.2+.2))*(1.06 if (t//1000)%2 else .78),ringtag=True,angle=50);T=(.70,6.12,0)
    for i in range(13):frond(m,i*TAU/13+.25*(i%2),(2.25,1.85,2.45)[i%3],(.62,1.02,.38)[i%3],.34,0x2a7a34,0xaae468,13,T)
    for i,a in enumerate((.3,1.5,2.7,3.9,5.2)):m.lathe([(0,-.15),(.11,-.10),(.145,.0),(.11,.10),(0,.15)],9,lambda co,n,t:lerp(C(0x4a2e18),C(0xa87a48),sstep(-.6,.9,n.y+n.z*.3)),M=TR(T[0]+.20*math.sin(a),T[1]-.20-.05*(i%2),.20*math.cos(a)),angle=70)
    return m
def n_ruinbit():
    m=WM('n_ruinbit',.4,.62);SC=(0x67765a,0xc4cbae);P=lambda co,n,t:lerp(lerp(C(SC[0]),C(SC[1]),sstep(-.75,.95,n.y*.6+n.z*.4-n.x*.15+.05))*(1+.13*noise(co,3)),C(0x7ab04a),.75*sstep(.55,.9,n.y+.4*noise(co,2.3)))
    M=TR(0,.80,0)@RY(.3)@RX(.08)@RZ(.05);m.box((1.36,.50,.78),P,bevel=.05,segs=1,M=M@TR(0,-.56,0));m.box((1.24,.44,.70),P,bevel=.04,segs=1,M=M@TR(0,-.06,0));m.box((1.40,.20,.82),P,bevel=.04,segs=1,M=M@TR(0,.27,0));m.box((1.00,.42,.62),P,bevel=.06,segs=1,M=M@TR(-.14,.58,0)@RZ(.04))
    for s in(1,-1):                                                              # a face cut in the middle course, with its square eyes and teeth
        q=lambda sx,sy,x,y,c:m.box((sx,sy,.05),lambda co,n,t:C(c)*(1+.1*noise(co,6)),bevel=.010,segs=1,M=M@TR(x,y,s*.352),ao=.6)
        for x in(-.26,.26):q(.20,.15,x,.02,0x3a4634);q(.09,.07,x,.02,0xaab890)
        q(.12,.18,0,-.05,0x9aa884);[q(.10,.07,x,-.20,0xb8c4a0) for x in(-.24,-.12,0,.12,.24)];[q(.12,.12,x*.50,.27,0x4a5840) for x in(-1,-.5,0,.5,1)]
    m.box((1.05,.26,.72),P,bevel=.05,segs=1,M=TR(.98,.10,.44)@RY(-.4)@RZ(.14));m.box((.42,.34,.40),P,bevel=.05,segs=1,M=TR(-.95,.12,.36)@RY(.7));m.lathe([(0,-.12),(.30,-.12),(.32,-.02),(.30,.10),(0,.10)],14,P,M=TR(.55,.10,-.62)@RX(.2),angle=40)
    for i in range(5):a=i*1.1+.4;vine(m,.62*math.sin(a)-.1,.36*math.cos(a),1.55,.55,i+20)
    for i,(x,z,s) in enumerate(((.95,-.12,.34),(-.75,.62,.32),(.30,.82,.30))):tuftg(m,x,z,s,i,0x2f7a3a,0x92e064)
    return m
def n_spire():
    m=WM('n_spire',.8,.62);rn=random.Random(6)
    for i,(x,z,h,r,tx,tz) in enumerate(((.50,.0,3.0,.62,.02,-.05),(-.02,.50,4.3,.80,.05,.03),(-.50,.03,5.6,.66,-.03,.05),(.05,-.50,6.9,.86,-.04,.0),(.98,.62,1.5,.34,.30,-.34),(-1.0,-.45,1.8,.36,-.26,.34),(-.62,.95,1.1,.28,.40,.26))):
        n=6;R=[];ph=rn.random()*6
        for u,f in((-.03,1.0),(.10,1.04),(.38,.80),(.66,.52),(.86,.27)):R.append([V3(r*f*math.sin(TAU*j/n+ph)*(1 if j%2 else .80),h*u+h*.03*math.sin(j*2.4+i),r*f*math.cos(TAU*j/n+ph)*(1 if j%2 else .80)) for j in range(n)])
        R.append([V3(r*.10*math.sin(1+i),h,r*.10*math.cos(1+i))+V3(.004*math.sin(TAU*j/n+ph),0,.004*math.cos(TAU*j/n+ph)) for j in range(n)]);m.loft(R,lambda co,nn,t,h=h:lerp(C(0x1a141e),lerp(C(0x5a4a72),C(0xb8a4d8),sstep(.45,1.0,nn.z*.5+nn.y*.4-nn.x*.5)),sstep(-.35,.95,nn.z*.5+nn.y*.4-nn.x*.5))*(1.12 if t%2 else .86),M=TR(x,0,z)@RZ(tz)@RX(tx),angle=8)
    for i in range(6):a=i*1.05+.3;stone(m,(1.25*math.sin(a),.02,1.20*math.cos(a)),(.24,.16,.20),(0x1e1824,0x6a5a7e),i,None,7,4)
    return m
def n_basalt():
    m=WM('n_basalt',.6,.62);rn=random.Random(3);K=0
    for i,(q,r_) in enumerate(((0,0),(1,0),(0,1),(-1,1),(-1,0),(0,-1),(1,-1),(2,-1),(-2,1),(1,1))):
        R=.40;x=R*1.74*(q+r_/2);z=R*1.51*r_;h=(3.15,2.2,1.65,2.6,1.9,2.75,1.35,.75,.95,.60)[i];o=rn.uniform(-.06,.06);seam=lambda co,n,h=h,i=i:lerp(C(0x25252c),C(0x7c7c8a),sstep(-.6,.95,n.y*.85+n.z*.3-n.x*.2))*(1.0 if n.y>.5 else (.62 if ((co.y*1.6+i*.37)%1)<.07 else 1.0))*(1+.12*noise(co,3))
        rr=[(-.12,1),(h*.30,1),(h*.31,.955),(h*.33,1),(h*.63,1),(h*.64,.955),(h*.66,1),(h-.05,1),(h,.88)];m.loft([[V3(x+R*.985*f*math.sin(TAU*j/6),y+(o*math.sin(TAU*j/6) if y>h-.1 else 0),z+R*.985*f*math.cos(TAU*j/6)) for j in range(6)] for y,f in rr],lambda co,n,t,s=seam:s(co,n),angle=20)
    for i,(x,z) in enumerate(((1.35,.62),(-1.25,-.5),(.25,1.35))):m.lathe([(0,-.12),(.24,-.12),(.26,.06),(.21,.10),(0,.10)],6,lambda co,n,t:lerp(C(0x25252c),C(0x7c7c8a),sstep(-.6,.95,n.y)),M=TR(x,.06,z)@RX(.3*(i-1))@RZ(.25),angle=20)
    return m
def n_bones():
    m=WM('n_bones',.25,.62);W=(0xa89c80,0xfaf4e0);P=lambda co,n,t:lerp(C(W[0]),C(W[1]),sstep(-.6,.85,n.y*.7+n.z*.3))*(1+.08*noise(co,7));Q=spline([V3(-.62,.03,.06),V3(-.35,.10,.02),V3(0,.13,-.02),V3(.30,.09,-.02),V3(.46,.08,.03)],5)
    for i,p in enumerate(Q[::1]):ro(m,[(0,-.024),(.034,-.022),(.040,0),(.034,.022),(0,.024)],tuple(p),0,7,P,RZ(math.pi/2))
    for i in range(6):
        x=-.32+i*.115;r=(.15,.20,.225,.225,.20,.15)[i];y=.12
        for s in(1,-1):tb(m,[(x,y,0),(x+.02,y+r*.72,s*r*.72),(x+.05,y+r*.30,s*r*1.18),(x+.07,-.01+.03*(i%2),s*r*.95)] if not(i==3 and s>0) else [(x,y,0),(x+.02,y+r*.72,s*r*.72),(x+.04,y+r*.5,s*r*1.05)],.014,0,5,3,P)
    from p_dun import skull,bone
    skull(m,(.62,.03,.10),1.25,RY(1.1)@RX(-.15))
    for a,b in(((-.62,.02,.30),(-.30,.03,.44)),((.10,.02,.40),(.42,.03,.34)),((-.45,.02,-.34),(-.10,.03,-.42))):bone(m,V3(*a),V3(*b),.020)
    tuftg(m,-.72,-.10,.22,2);tuftg(m,.30,-.34,.20,4);return m
def seapine(n,lean,th,seed):
    m=WM(n);K=(0x3c2e28,0x8a705a);top=V3(th*lean*.92,th,0);bole(m,[(0,-.15,0),(th*lean*.22,th*.33,.03),(th*lean*.62,th*.72,-.04),tuple(top)],.29,.12,*K,n=11,k=4,roots=5,flare=.95,ridge=.07);B=[]
    for i,(u,L,dz,up) in enumerate(((.66,.70,.45,.34),(.76,1.20,-.62,.30),(.86,1.35,.60,.24),(.95,1.75,-.30,.14),(1.0,1.55,.25,.24))):
        p=V3(th*lean*(.22+.78*u if u<1 else .95)*.98,th*u,0);e=p+V3(L,up,dz);bole(m,[tuple(p),tuple(p.lerp(e,.5)+V3(0,.12,0)),tuple(e)],.085,.03,*K,n=6,k=2,roots=0,flare=.3);B+=[(e.x-.10,e.y+.10,e.z,1.02-.07*i,.36),(e.x-.72,e.y+.05,e.z*.7,.72,.34)]
    B=[(top.x+.55,th+.28,0,1.12,.38)]+B;mass(m,B,0x1c4a44,0x5cae84,cards=44,L=.34,W=.055,seed=seed,seg=12,rows=6,bump=.12);return m
def n_seapine0():return seapine('n_seapine0',.32,3.4,3)
def n_seapine1():return seapine('n_seapine1',.46,4.2,8)
# ---- the plants that are picked, and ore in the rock: 0 takes the colour of the kind ----
def leafset(m,n,L,w,up,c0=0x3a8236,c1=0xa4e064,ph=0,y=0,x=0,z=0):
    V=[];F=[]
    for i in range(n):a=TAU*i/n+ph;d=V3(math.sin(a),0,math.cos(a));e=V3(math.cos(a),0,-math.sin(a));l=L*(.85+.3*((i*3)%4)/4);o=len(V);p=V3(x,y,z);V+=[p,p+d*l*.45+e*w+V3(0,up*.75,0),p+d*l+V3(0,up*.45,0),p+d*l*.45-e*w+V3(0,up*.75,0),p+d*l*.5+V3(0,up*.60,0)];F+=[(o,o+1,o+4),(o+1,o+2,o+4),(o+4,o+2,o+3),(o,o+4,o+3),(o,o+4,o+1),(o+1,o+4,o+2),(o+4,o+3,o+2),(o,o+3,o+4)]
    leafy(m,raw(m,V,F,lambda co,nn,t:lerp(C(c0),C(c1),sstep(-.4,.9,abs(nn.y))*.6+.4*sstep(y,y+up,co.y))*(1 if (t%8)<4 else .74)))
def v_flower():
    m=WM('v_flower',.16)
    for i,(x,z,h,ph) in enumerate(((-.13,.0,.33,0),(.01,.07,.45,.4),(.14,-.03,.38,.9),(.03,-.13,.28,1.3))):
        t=V3(x*1.25,h,z*1.25);leafy(m,m.tube(spline([V3(x*.4,-.03,z*.4),V3(x*.9,h*.5,z*.9),t],3),.011,5,lambda co,n,q:lerp(C(0x3a7a34),C(0x8acc58),sstep(0,.4,co.y)),angle=80))
        M=TR(*t)@RX(z*1.6+.25)@RZ(-x*1.5)
        for q in range(7):
            a=TAU*q/7+ph;d=V3(math.sin(a),0,math.cos(a));e=V3(math.cos(a),0,-math.sin(a));V=[M@v for v in(d*.018,d*.06+e*.030+V3(0,.018,0),d*.115+V3(0,.012,0),d*.06-e*.030+V3(0,.018,0),d*.062+V3(0,.006,0))]
            m.mesh(V+[v-M.to_3x3()@V3(0,.004,0) for v in V],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(5,9,6),(6,9,7),(7,9,8),(8,9,5)],lambda co,n,k,t=t:lerp(.72,1.16,sstep(.02,.10,(co-t).length))*(1 if n.y>-.2 else .75),zone=0,angle=30,ao=.4)
        m.lathe([(0,-.012),(.028,.004),(.022,.024),(0,.032)],8,lambda co,n,k:lerp(C(0xc88a1c),C(0xffec90),sstep(-.2,.9,n.y)),M=M,angle=70)
    leafset(m,7,.20,.032,.13);return m
def v_bush():
    m=WM('v_bush',.25);mass(m,[(0,.34,0,.40,.80),(.27,.27,.13,.27,.80),(-.25,.28,-.10,.30,.80),(-.02,.24,.28,.24,.80)],0x2f7f3e,0x92dc56,cards=26,L=.16,W=.055,seed=3,seg=11,rows=7);B=[(0,.34,0,.40),(.27,.27,.13,.27),(-.25,.28,-.10,.30),(-.02,.24,.28,.24)]
    for i in range(20):
        b=B[i%4];a=i*2.39996;y=-.25+.95*((i*7)%11)/11;h=math.sqrt(1-y*y);p=V3(b[0]+b[3]*1.05*h*math.sin(a),b[1]+b[3]*.84*y,b[2]+b[3]*1.05*h*math.cos(a))
        if any(o is not b and ((p.x-o[0])**2+((p.y-o[1])/.8)**2+(p.z-o[2])**2)<o[3]**2 for o in B):continue
        m.lathe([(0,-.045),(.036,-.022),(.042,.006),(.026,.036),(0,.042)],7,lambda co,n,t:lerp(.55,1.45,sstep(-.6,.95,n.y*.8+n.z*.3)),M=TR(*p),zone=0,angle=75)
    return m
def v_root():
    m=WM('v_root',.18);m.lathe([(0,-.04),(.24,-.03),(.17,.035),(.10,.05),(0,.05)],14,lambda co,n,t:lerp(C(0x4a3220),C(0x9a7048),sstep(-.2,1,n.y))*(1+.2*noise(co,9)),deform=lambda v,a:v*(1+.10*math.sin(a*4)),angle=60);m.lathe([(0,.00),(.085,.02),(.105,.065),(.088,.110),(.045,.140),(0,.146)],11,lambda co,n,t:lerp(.62,1.35,sstep(-.6,.95,n.y*.7+n.z*.4))*(.82 if int(co.y*70)%3==0 else 1),zone=0,angle=60)
    leafset(m,6,.36,.055,.34,y=.13);leafset(m,5,.26,.045,.42,0x3a8236,0xb4ec74,.5,.13);return m
def v_shroom():
    m=WM('v_shroom',.14)
    for i,(x,z,s,t) in enumerate(((0,0,1.15,.0),(.17,.08,.80,.22),(-.13,.12,.68,-.2),(.06,-.15,.55,.1),(-.17,-.06,.45,-.25))):
        M=TR(x,-.02,z)@RZ(-t);m.lathe([(0,0),(.052*s,.0),(.034*s,.08*s),(.030*s,.20*s)],7,lambda co,n,q:lerp(C(0xb0a488),C(0xfff8e6),sstep(-.6,.9,n.y*.4+n.z*.5+.2)),M=M,angle=70);m.lathe([(.028*s,.185*s),(.118*s,.198*s)],12,lambda co,n,q:C(0xf0e0c4)*(.86 if q%2 else .66),M=M,caps=False,angle=20)
        m.lathe([(.116*s,.197*s),(.126*s,.215*s),(.108*s,.266*s),(.062*s,.303*s),(0,.314*s)],10,lambda co,n,q:lerp(.62,1.32,sstep(-.4,.95,n.y*.75+n.z*.3)),M=M,zone=0,angle=65)
        for k in range(5 if s>1 else 3 if s>.6 else 0):a=k*2.1+i;q=(.045,.085,.070,.095,.030)[k]*s;y=(.306,.284,.297,.270,.311)[k]*s;m.lathe([(0,-.006),(.014*s,.0),(0,.007)],6,flat3(0xfff8ea),M=M@TR(q*math.sin(a),y,q*math.cos(a)),angle=80)
    tuftg(m,.16,-.12,.20,3);return m
def v_thistle():
    m=WM('v_thistle',.16)
    for i,(x,z,h) in enumerate(((0,0,.66),(.10,.06,.50),(-.10,.03,.44))):
        t=V3(x*1.5,h,z*1.5);m.tube(spline([V3(x*.2,-.03,z*.2),V3(x*.9,h*.55,z*.9),t],3),.014,5,lambda co,n,q:lerp(C(0x5a6e54),C(0xaabc9a),sstep(-.5,.9,n.y+n.z*.4)),angle=80);s=1.15-.2*i
        m.lathe([(0,-.045*s),(.040*s,-.02*s),(.052*s,.02*s),(.036*s,.055*s),(0,.06*s)],9,lambda co,n,q:lerp(C(0x4a6246),C(0xa4b88c),sstep(-.5,.9,n.y))*(1.1 if q%2 else .8),M=TR(*t),angle=30)
        for k in range(14):a=k*2.4;q=.050*s*math.sqrt(k/14);d=V3(math.sin(a)*.55*math.sqrt(k/14),1,math.cos(a)*.55*math.sqrt(k/14)).normalized();p=t+V3(q*math.sin(a),.045*s,q*math.cos(a));m.lathe([(.011*s,0),(0,.095*s)],3,lambda co,n,q,p=p:lerp(.75,1.45,sstep(p.y,p.y+.09,co.y)),M=TR(*p)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4(),zone=0,angle=80,ao=.3)
    V=[];F=[]
    for i in range(11):
        a=i*2.4;y=.03+.035*i;d=V3(math.sin(a),0,math.cos(a));e=V3(math.cos(a),0,-math.sin(a));L=.26-.012*i;p=V3(0,y,0);o=len(V);V+=[p,p+d*L*.35+e*.045+V3(0,.05,0),p+d*L*.5+e*.012+V3(0,.055,0),p+d*L*.7+e*.035+V3(0,.05,0),p+d*L+V3(0,.07,0),p+d*L*.7-e*.035+V3(0,.05,0),p+d*L*.5-e*.012+V3(0,.055,0),p+d*L*.35-e*.045+V3(0,.05,0)];T=[(0,1,2),(2,3,4),(2,4,6),(6,4,5),(0,2,6),(0,6,7)];F+=[(o+a_,o+b_,o+c_) for a_,b_,c_ in T]+[(o+a_,o+c_,o+b_) for a_,b_,c_ in T]
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x5a7050),C(0xc0d0a4),sstep(0,.3,math.hypot(co.x,co.z)))*(1 if (t%12)<6 else .75)));return m
def v_moss():
    m=WM('v_moss',.14);rn=random.Random(4)
    for i,(x,z,r) in enumerate(((0,0,.17),(.20,.07,.13),(-.17,.12,.14),(.04,-.20,.12),(-.18,-.12,.10),(.15,.22,.09))):m.lathe([(0,-.02),(r,-.02),(r*.96,r*.24),(r*.62,r*.52),(0,r*.62)],12,lambda co,n,t:lerp(.55,1.30,sstep(-.3,.95,n.y))*(1+.16*noise(co,16)),M=TR(x,0,z),deform=lambda v,a,i=i:v*(1+.08*math.sin(a*4+i)),zone=0,angle=70)
    for i in range(16):a=i*2.4;q=.05+.18*math.sqrt(i/16);p=V3(q*math.sin(a),.05,q*math.cos(a));m.tube([p,p+V3(.01,.08+.03*(i%3),.0)],.004,3,lambda co,n,t:1.1,zone=0,angle=80,ao=.2);m.lathe([(0,-.010),(.012,0),(0,.016)],5,lambda co,n,t:1.6,M=TR(p.x+.01,p.y+.09+.03*(i%3),p.z),zone=0,angle=80,ao=.2)
    stone(m,(.10,.0,-.06),(.13,.10,.11),GR,2,None,7,4);return m
def v_reed():
    m=WM('v_reed',.2);rn=random.Random(7)
    for i in range(13):
        a=i*2.4;q=.05*math.sqrt(i);x,z=q*math.sin(a),q*math.cos(a);H=rn.uniform(.7,1.22);b=rn.random()*TAU;cx,cz=math.cos(b),-math.sin(b);bd=rn.uniform(.08,.26);V=[];F=[]
        for f in(1,-1):
            o=len(V)
            for u,w in((0,.018),(.45,.024),(1,0)):V+=[V3(x+s*w*cx+bd*u*u*math.sin(a),H*(u-.10*u**4)-.05*(u==0),z+s*w*cz+bd*u*u*math.cos(a)) for s in(-1,1)]
            for j in range(2):g=o+j*2;F.append((g,g+1,g+3,g+2) if f>0 else (g+1,g,g+2,g+3))
        leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x3f7034),C(0xc4e078),sstep(0,1.1,co.y))))
    for i,(x,z,H) in enumerate(((0,0,1.18),(.10,.05,1.0),(-.08,.07,.92))):leafy(m,m.tube([V3(x*.4,-.04,z*.4),V3(x,H,z)],.010,5,flat3(0x9aa858),angle=60));m.lathe([(0,0),(.034,.02),(.038,.17),(.028,.21),(.005,.22),(.003,.29),(0,.29)],8,lambda co,n,t:lerp(.62,1.35,sstep(-.6,.9,n.z*.6+n.y*.4+.2)),M=TR(x,H-.21,z),zone=0,angle=50)
    return m
def v_wheat():
    m=WM('v_wheat',.16);rn=random.Random(5)
    for i in range(7):
        a=i*2.4;q=.055*math.sqrt(i);H=rn.uniform(.78,.98);b=V3(q*math.sin(a),-.03,q*math.cos(a));l=.10+.05*(i%3);t=b+V3(l*math.sin(a),H,l*math.cos(a));e=t+V3(.10*math.sin(a),.10,.10*math.cos(a));Q=spline([b,b.lerp(t,.55)+V3(-.02*math.sin(a),0,-.02*math.cos(a)),t],2);leafy(m,m.tube(Q,.008,4,lambda co,n,k:lerp(C(0x8a8a3a),C(0xe4cc6a),sstep(.1,.8,co.y)),angle=80,ao=.3));d=(e-t).normalized();s=d.orthogonal().normalized()
        for k in range(6):
            p=t+d*(.022*k-.02);sd=s*(1 if k%2 else -1);m.lathe([(0,-.022),(.018,.0),(0,.030)],4,lambda co,n,k_:lerp(.70,1.35,sstep(-.6,.9,n.y+n.z*.3)),M=TR(*(p+sd*.014))@V3(0,1,0).rotation_difference((d+sd*.5).normalized()).to_matrix().to_4x4(),zone=0,angle=80,ao=.3)
        for k in range(3):p=t+d*.10;dd=(d+s*(.3*(k-1))).normalized();x=d.cross(dd) if k!=1 else s;x=x.normalized()*.003;raw(m,[p-x,p+x,p+dd*.13],[(0,1,2),(0,2,1)],flat3(0xf4dc84))
    for i in range(4):a=i*1.7;frond(m,a,.34,.22,.020,0x7a8a34,0xd8cc68,5,(0,.10+.08*i,0))
    return m
def v_ore():
    m=WM('v_ore',.3,.62);stone(m,(0,.30,0),(.78,.56,.68),(0x565c6c,0xb8bcc8),21,RY(.4),11,7);stone(m,(.58,.10,.32),(.30,.24,.28),(0x565c6c,0xb8bcc8),24,None,8,5);stone(m,(-.60,.08,.22),(.26,.20,.24),(0x565c6c,0xb8bcc8),26,None,8,5);rn=random.Random(4);bv=None
    for i in range(13):
        a=i*2.39996+.3;y=-.10+.85*((i*5)%13)/13;h=math.sqrt(1-y*y);d=V3(h*math.sin(a),y,h*math.cos(a));p=V3(d.x*.73,.30+d.y*.52,d.z*.63);s=rn.uniform(.075,.135);M=TR(*p)@V3(0,1,0).rotation_difference((d+V3(rn.uniform(-.3,.3),.2,rn.uniform(-.3,.3))).normalized()).to_matrix().to_4x4()
        m.lathe([(0,-.6*s),(.75*s,-.4*s),(1.0*s,.25*s),(.55*s,.85*s),(0,1.05*s)],5+i%2,lambda co,n,t:lerp(.55,1.65,sstep(-.5,.95,n.y*.7+n.z*.4-n.x*.15)),M=M,zone=0,angle=12)
    tuftg(m,.72,-.20,.26,3);return m
def m_pier():       # what the miners left standing to hold the roof up, with a collar of timber
    m=WM('m_pier',.4,.62);rn=random.Random(9);seg=13;R=[]
    for i,(y,r) in enumerate(((-.05,.95),(.22,.80),(.60,.66),(1.05,.57),(1.55,.54),(2.05,.55),(2.55,.58),(3.0,.68),(3.35,.84),(3.65,1.02))):R.append([V3((r*(1+rn.uniform(-.13,.10)))*math.sin(TAU*j/seg+.12*i),y+rn.uniform(-.07,.07)*(0<i<9),(r*(1+rn.uniform(-.13,.10)))*math.cos(TAU*j/seg+.12*i)) for j in range(seg)])
    m.loft(R,lambda co,n,t:lerp(C(0x463628),C(0xb8946c),sstep(-.75,.95,n.y*.55+n.z*.4-n.x*.15+.12))*(1+.16*noise(co,2.6)),angle=30)
    for y in(.95,2.55):
        for s in(1,-1):bx(m,(1.40,.17,.16),(0,y,s*.60),0x8a5e34,RY(.0),.02);bx(m,(.16,.17,1.36),(s*.62,y+.02,0),0x7e5530,None,.02)
        for x in(-.62,.62):
            for z in(-.62,.62):ro(m,[(.030,-.02),(.030,.02),(0,.03)],(x,y+.09,z),0x5a5a64,6)
    for i in range(4):a=i*1.6+.5;stone(m,(.82*math.sin(a),.03,.80*math.cos(a)),(.18,.13,.16),(0x4a3a2c,0xb08e68),i,None,7,4)
    return m
# ---- the farm fields ----
def n_wheats():       # a patch of standing wheat, three and a half paces square
    m=WM('n_wheats',.5);rn=random.Random(12);V=[];F=[];K=[];E=[]
    for i in(-1,0,1):
        for j in(-1,0,1):
            cx,cz=i*1.2+rn.uniform(-.12,.12),j*1.2+rn.uniform(-.12,.12)
            for q in range(15):
                a=q*2.39996+i+j*2;r=.50*math.sqrt((q+.4)/15);x,z=cx+r*math.sin(a),cz+r*math.cos(a);H=rn.uniform(.80,1.16);l=rn.uniform(.04,.20);b=a+rn.uniform(-.9,.9);t=V3(x+l*math.sin(b),H,z+l*math.cos(b));c=rn.random()*math.pi;s=V3(math.cos(c),0,math.sin(c))*.016;f=V3(x,-.05,z);md=f.lerp(t,.55)-V3(l*.18*math.sin(b),0,l*.18*math.cos(b));o=len(V);V+=[f-s,f+s,md-s,md+s,t];F+=[(o,o+1,o+3),(o,o+3,o+2),(o+2,o+3,o+4),(o+1,o,o+2),(o+1,o+2,o+3),(o+3,o+2,o+4)];K+=[rn.uniform(.88,1.12)]*6
                if q%3==0:e=V3(math.sin(b+1),0,math.cos(b+1));o=len(V);p=f.lerp(md,.9);V+=[p,p+e*.10+V3(0,.13,0),p+e*.30+V3(0,.03,0)];F+=[(o,o+1,o+2),(o,o+2,o+1)];K+=[1.0]*2
                E.append((t,(t-md+V3(.05*math.sin(b),-.02,.05*math.cos(b))).normalized(),rn.uniform(.21,.29),rn.uniform(.9,1.15)))
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x8c9440),C(0xe8cf70),sstep(.1,.85,co.y))*K[t]));V=[];F=[]
    for t,d,L,k in E:
        s=d.orthogonal().normalized();u=d.cross(s);o=len(V);V+=[t-d*.03]+[t+d*L*.38+(s*math.cos(TAU*q/4)+u*math.sin(TAU*q/4))*.043 for q in range(4)]+[t+d*L];F+=[(o,o+1+(q+1)%4,o+1+q) for q in range(4)]+[(o+5,o+1+q,o+1+(q+1)%4) for q in range(4)]
    me=raw(m,V,F,lambda co,n,t:lerp(C(0xb8882a),C(0xffe486),sstep(-.6,.9,n.y*.6+n.z*.4)));(sum(p.normal.dot(p.center-Vector(V[p.vertices[0]])) for p in me.data.polygons[:4])<0) and me.data.flip_normals();leafy(m,me);return m
def n_turnips():      # three turnips in their row
    m=WM('n_turnips',.25)
    for j in(-1,0,1):
        x,z=.10*math.sin(j*3+1),j*1.2+.6;M=TR(x,0,z);m.lathe([(0,.02),(.10,.05),(.135,.11),(.105,.17),(.045,.20),(0,.205)],11,lambda co,n,t:lerp(C(0xf4e8f0),C(0xb04a90),sstep(.09,.15,co.y))*lerp(.7,1.15,sstep(-.6,.9,n.y*.6+n.z*.4)),M=M,angle=60);leafset(m,6,.40,.075,.36,0x2f7a34,0x92dc58,j*.7,.18,x,z);leafset(m,4,.26,.055,.46,0x3a8a38,0xb0ec74,j*.7+.5,.18,x,z)
    return m
def n_furrow():       # one long ridge of dug earth, 17.6 m along z
    m=WM('n_furrow',.3);rn=random.Random(3);R=[];N=45
    for i in range(N):
        z=-8.8+17.6*i/(N-1);e=0 if i in(0,N-1) else 1;h=(.135+.05*rn.uniform(-1,1))*e+.005;w=.40*(1+.14*rn.uniform(-1,1))*(.5+.5*e);x=.05*math.sin(i*.7);R.append([V3(x+w,-.05,z),V3(x+w*.72,h*.62,z+rn.uniform(-.08,.08)),V3(x+w*.10,h,z+rn.uniform(-.08,.08)),V3(x-w*.62,h*.70,z+rn.uniform(-.08,.08)),V3(x-w,-.05,z)])
    m.loft(R,lambda co,n,t:lerp(C(0x6a4a30),C(0xb48a5c),sstep(-.1,1,n.y))*(1+.18*noise(co,5)),closed=False,caps=False,angle=32)
    for i in range(34):z=rn.uniform(-8.6,8.6);x=rn.choice((-1,1))*rn.uniform(.30,.52);s=rn.uniform(.045,.095);stone(m,(x,.01,z),(s,s*.7,s*.9),(0x5e4028,0xa87e52),i,None,6,4)
    return m
# ---- a boulder balanced on a slope, that rolls when it is struck: 1 m to its skin, its middle at 0; and the stones it rests on ----
def n_ball():
    m=WM('n_ball',.35,.62);r=V3(3.1,7.7,1.3);LIC=((0x7f8f52,0xb8c878),(0xc89a48,0xe8c878));spots=[V3(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e)) for a,e in((.4,.6),(2.2,-.2),(3.9,.5),(5.2,-.6),(1.3,-.9),(4.6,1.1))]
    def band(co,n,q):
        d=V3(*co).normalized();g=max((sstep(.40+.05*(i%3),.26,(d-w).length+.10*noise(co,5)),i) for i,w in enumerate(spots))
        if g[0]>0:c=LIC[g[1]%2];q=lerp(q,lerp(C(c[0]),C(c[1]),sstep(-.6,.9,n.y))*(1+.2*noise(co,9)),g[0]*.9)
        return q
    m.lathe([(math.sin(math.pi*i/14),-math.cos(math.pi*i/14)) for i in range(15)],20,lambda co,n,t:band(co,n,lerp(C(0x5e5c58),C(0xc6beae),sstep(-.75,.95,n.y*.75+n.z*.22-n.x*.12))*(1+.12*noise(co,2.2))),deform=lambda v,a:(lambda d:d*(1+.075*noise(d*1.9+r,1)-.045*max(0,noise(d*3.7+r,1))))(v.normalized() if v.length>1e-6 else V3(0,1 if v.y>0 else -1,0)),angle=22)
    for P in([(.10,.98,.22),(.24,.86,.50),(.16,.66,.76),(.30,.40,.89),(.22,.16,.99)],[(-.70,.62,-.40),(-.86,.34,-.42),(-.82,.04,-.60),(-.90,-.22,-.42)],[(.55,-.30,-.80),(.40,-.02,-.94),(.50,.24,-.86)]):m.tube(spline([V3(*p).normalized()*1.012 for p in P],3),lambda u:.016*(1-abs(u*2-1)**3)+.004,4,flat3(0x34322f),angle=80,ao=0)
    return m
def n_chock():
    m=WM('n_chock',.4,.62)
    for i in range(5):a=i/5*TAU+.4;stone(m,(math.cos(a)*.74,.10,math.sin(a)*.74),(.24+.05*(i%2),.17+.04*(i%3),.22),(0x54524e,0xaca698),i+4,RY(i*1.3),9,6)
    for i in range(5):a=i/5*TAU+1.0;tuftg(m,math.cos(a)*.95,math.sin(a)*.95,.30,i+3)
    return m
