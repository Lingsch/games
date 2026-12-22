from kit import *
from sample import noise,ringpts,wood,at,herb,bowl,apple,stew,sword
V3=lambda x,y,z=0:Vector((x,y,z))
RX=lambda a:Matrix.Rotation(a,4,'X'); RY=lambda a:Matrix.Rotation(a,4,'Y'); RZ=lambda a:Matrix.Rotation(a,4,'Z'); TR=lambda *p:Matrix.Translation(p)
flat=lambda b:(lambda co,n,t:b)
hexc=lambda h,k=1:(lambda co,n,t:srgb(h)*k)
def grad(a,b,y0,y1,ax=1): 
    A,B=srgb(a),srgb(b); return lambda co,n,t:lerp(A,B,sstep(y0,y1,co[ax]))
def zg(a,b,y0,y1,ax=1): return lambda co,n,t:lerp(a,b,sstep(y0,y1,co[ax]))
def woodz(a=.78,b=1.15,f=300): return lambda co,n,t:lerp(a,b,.5+.5*math.sin(co.x*f*2+co.z*f*1.6+3*noise(Vector((co.x*3,co.y,co.z*3)),7)))
def grip(m,y0,y1,r,turns,zone=1,paint=None,seg=14,sw=.0030,deep=.0022,sub=5,axis=None):
    R=[];rows=turns*sub
    for i in range(rows+1):
        v=i/rows;y=lerp(y0,y1,v);q=r+sw*math.sin(math.pi*v)**.8;ring=[];c=axis(y) if axis else V3(0,0,0)
        for j in range(seg):
            ph=(v*turns-j/seg)%1;rr=q+deep*(ph**.55 if ph<.82 else (1-ph)/.18*.9);a=TAU*j/seg;ring.append(V3(c.x+rr*math.sin(a),y,c.z+rr*math.cos(a)*.93))
        R.append(ring)
    def lea(co,n,t):
        a=math.atan2(co.x,co.z)/TAU;ph=((co.y-y0)/(y1-y0)*turns-a)%1;k=lerp(.64,1.26,sstep(0,.75,ph))*(1 if ph<.86 else .62);return paint*k if paint is not None else k
    m.loft(R,lea,zone=None if paint is not None else zone,angle=70,ao=.8)
def band(m,y,r,h,zone=2,paint=flat(1.06),seg=16,M=None,**k):
    m.lathe([(r*.7,-h/2),(r*.93,-h/2),(r*1.08,-h*.2),(r*1.08,h*.2),(r*.93,h/2),(r*.7,h/2)],seg,paint,zone=zone,M=(M or Matrix())@TR(0,y,0),angle=35,**k)
def stud(m,M,r,zone=0,paint=flat(1.25),seg=9): m.lathe([(r,-r*.25),(r,r*.2),(r*.7,r*.62),(0,r*.8)],seg,paint,zone=zone,M=M,angle=45)
def ball(m,r,paint,zone=None,M=None,seg=14,rows=8,sq=(1,1,1),**k):
    m.lathe([(r*math.sin(math.pi*i/rows)*sq[0],-r*math.cos(math.pi*i/rows)*sq[1]) for i in range(rows+1)],seg,paint,zone=zone,M=M,angle=80,**k)
def plate(m,pts,z0,z1,paint,zone=None,bevel=.002,inset=1,segs=1,M=None,angle=30,**k):
    c=sum((Vector((*p,0)) for p in pts),Vector())/len(pts)
    A=[V3(x,y,z0) for x,y in pts];B=[V3(c.x+(x-c.x)*inset,c.y+(y-c.y)*inset,z1) for x,y in pts]
    m.loft([A,B],paint,zone=zone,bevel=bevel,segs=segs,M=M,angle=angle,**k)
def shaft(m,y0,y1,r,zone=1,seg=10,n=9,paint=None,wob=0,M=None):
    m.lathe([(0,y0)]+[(r(i/n) if callable(r) else r,lerp(y0,y1,i/n)) for i in range(n+1)]+[(0,y1)],seg,paint or woodz(),zone=zone,M=M,angle=45,deform=(lambda v,a:v+V3(wob*math.sin(v.y*9),0,wob*math.cos(v.y*7)*.6)) if wob else None)
def blade(m,y0,y1,w,t,zone=0,paint=None,full=(.70,.62),st=None,cx=lambda u:0,edge=.66,fw=.24,fd=.38,right=None,angle=8):
    """w,t: half width and half thickness by u. right: half width on +x when it differs."""
    R=[]
    for u in st or [0,.03,.06,.12,.2,.3,.4,.5,.6,.66,.70,.76,.82,.88,.93,.97,1]:
        y=lerp(y0,y1,u);W=w(u);X=(right or w)(u);T=t(u);f=sstep(full[0],full[1],u)*sstep(.0,.05,u) if full else 0;fl=lerp(T*.97,T*fd,f);e=.0004;c=cx(u)
        P=[(X,e),(X*edge,T),(X*.34,T*1.02),(X*fw,fl),(-W*fw,fl),(-W*.34,T*1.02),(-W*edge,T),(-W,e)]
        R.append([V3(c+x,y,z) for x,z in P]+[V3(c+x,y,-z) for x,z in P[::-1]])
    def steel(co,n,k):
        j=k if k<8 else 14-k
        if k<0:return 1
        b={0:1.24,6:1.24,1:.96,5:.96,2:.70,4:.70,3:.74}.get(j,1.28) if full else {0:1.24,6:1.24,7:1.28,-1:1.28}.get(j,.96 if j<3 else .84)
        return b*lerp(.88,1.06,sstep(y0,lerp(y0,y1,.5),co.y))
    m.loft(R,paint or steel,zone=zone,angle=angle)
def guard(m,half,y,rise,h,d,zone=2,paint=None,lobe=.0085,n=20,p=3.2,power=2.2,collars=True):
    sec=[]
    for i in range(n+1):
        u=i/(n/2)-1;a=abs(u);yy=y+rise*a**power;end=max(0,(a-.94)/.06)**2
        hh=max(.0015,h+.005*math.exp(-(a/.16)**2)-.0035*math.sin(a*2.67)+lobe*math.exp(-((a-.9)/.1)**2)-end*(h+lobe)*.75)
        dd=max(.0015,d+.006*math.exp(-(a/.18)**2)+lobe*.5*math.exp(-((a-.9)/.1)**2)-end*d*.9)
        tl=math.atan2(rise*power*a**(power-1)*math.copysign(1,u),half)
        sec.append([V3(half*u-math.sin(tl)*q.x*hh,yy+math.cos(tl)*q.x*hh,q.z*dd) for q in ringpts(0,1,1,10,p)])
    m.loft(sec,paint or (lambda co,n,t:lerp(.82,1.14,sstep(0,half,abs(co.x)))*(1.08 if n.y>.5 else 1)),zone=zone,angle=34)
