# What stands in the squares of the far towns (Build 17.0), and what a town looks like when one of the four ruins holds it: the Dead
# Fleet's sails, bell and lamps, the Combine's boards, booths and tanks, the vines and the heart of the Overgrowth, the Brood's glass and horns.
# buildh.py bakes them; packheld.py writes art/props/square.bin (u_) and art/props/held.bin (hl_, hg_, hv_, hb_).
from p_city import *
from p_far3 import earth,flw,turf
from p_far2 import tuft
from p_dun import skull,lf,skull2
from p_civic import cloth,orient,finial,bigbell,lantern,gearp,hang
from p_city import _wd,_stn,_irn
from p_kit import lit as lit3
CL=lambda c,a=.66,b=1.12:tag(_wd(c,a,b,.08,6),4)                # cloth of one colour
PT=lambda c,a=.62,b=1.18,nz=.10,f=5:tag(_wd(c,a,b,nz,f),0)      # plain paint
RK=lambda c,a=.58,b=1.14:tag(_wd(c,a,b,.16,3),8)
TM=lambda c,a=.6,b=1.18:tag(_wd(c,a,b),1)
GOLDP=lambda:irn(0xe0ac3c,1.25)
def glow(m,ob,z=253):lit3(m,ob or m.parts[-1][0],z);return ob or m.parts[-1][0]
def post(m,x,z,y0,y1,r=.10,c=0x5a4028,seg=8,t=0):tb(m,[(x,y0,z),(x+t,y1,z)],r,vr(c,.08),seg,1,TM(vr(c,.08)))
def bar3(m,a,b,r,c,seg=7,k=1):tb(m,[a,b] if len(a)==3 else a,r,c,seg,k,TM(c))
def box_(m,s,p,c,R=None,bev=.012,paint=None,zone=None):bx(m,s,p,c,R,bev,paint or TM(c),zone)
def bowl(m,p,r,h,c,paint=None,seg=22,lip=.10,water=None):      # a round basin on the ground
    P=paint or stn(c);ro(m,[(r*.90,0),(r*1.02,.04*h),(r,.80*h),(r*1.06,.86*h),(r*1.06,h),(r-lip,h),(r-lip*1.25,.30*h),(0,.28*h)],p,c,seg,P)
    if water is not None:m.lathe([(0,h*.84),(r-lip*1.05,h*.84)],seg,lambda co,n,t:lerp(C(water),C(0xe8ffff),.25*sstep(.6,1,math.hypot(co.x-p[0],co.z-p[2])/r)+.12*noise(co,4)),M=TR(*p),caps=False,ao=0)
# ================================================================ the squares ================================================
def u_throne():
    m=M_('u_throne');w=.72
    box_(m,(1.7,.16,1.4),(0,.08,.05),0x4a3422,bev=.03);box_(m,(1.35,.34,.95),(0,.36,0),0x6a4a2e,bev=.03);box_(m,(1.22,.14,.88),(0,.60,.03),0,paint=zp(.66,1.14,.06),zone=0,bev=.05)
    for s in(-1,1):
        tb(m,[(s*.70,.16,-.42),(s*.72,1.5,-.46),(s*.66,2.75,-.50)],.085,0x5a3c26,9,3,TM(0x5a3c26));finial(m,(s*.66,2.75,-.50),.30);box_(m,(.16,.12,.98),(s*.70,1.02,.0),0x7a5636,bev=.04);tb(m,[(s*.70,.16,.44),(s*.70,1.0,.44)],.075,0x5a3c26,8,1,TM(0x5a3c26));ball(m,.115,GOLDP(),M=TR(s*.70,1.10,.46),seg=10,rows=7)
    m.loft([[V3(x*k,y,z) for z in(-.52,-.40)] for x,y,k in((-w*.92,.62,1),(-w*.92,2.35,.92),(-w*.5,2.75,.92),(0,3.02,.9),(w*.5,2.75,.92),(w*.92,2.35,.92),(w*.92,.62,1))],TM(0x6a4a2e),closed=False,caps=False,angle=30)
    plate(m,[(-w*.84,.66),(w*.84,.66),(w*.78,2.30),(w*.42,2.66),(0,2.88),(-w*.42,2.66),(-w*.78,2.30)],-.50,-.38,TM(0x6a4a2e),bevel=.02);plate(m,[(-w*.62,.72),(w*.62,.72),(w*.58,2.0),(0,2.42),(-w*.58,2.0)],-.39,-.33,zp(.66,1.14,.06),zone=0,bevel=.03)
    ro(m,[(.17,-.02),(.20,0),(.17,.03),(0,.045)],(0,2.60,-.37),GOLD,18,GOLDP(),RX(math.pi/2));[nail(m,(x,y,-.325),h=GOLD,r=.022) for x,y in((-.52,.85),(.52,.85),(-.50,1.4),(.50,1.4),(-.48,1.95),(.48,1.95))]
    return m
def u_fountain():
    m=M_('u_fountain');s=0xb8b4ac;bowl(m,(0,0,0),2.3,.74,s,seg=28,lip=.24,water=0x4ab4d8);ro(m,[(.62,.20),(.42,.42),(.30,.9),(.40,1.35),(.46,1.42)],(0,0,0),s,14,stn(s));bowl(m,(0,1.36,0),1.05,.34,s,seg=22,lip=.12,water=0x6acbe4);ro(m,[(.24,0),(.14,.25),(.20,.60),(.30,.72)],(0,1.62,0),s,12,stn(s));bowl(m,(0,2.30,0),.46,.22,s,seg=16,lip=.07,water=0x8ae0f0);finial(m,(0,2.46,0),.42)
    for i in range(8):
        a=TAU*i/8;q=[(1.0*math.sin(a),1.62,1.0*math.cos(a)),(1.32*math.sin(a),1.40,1.32*math.cos(a)),(1.52*math.sin(a),.62,1.52*math.cos(a))];tb(m,q,lambda u:.030+.022*u,0xc8f4ff,5,4,lambda co,n,t:C(0xcaf2ff)*lerp(.86,1.12,sstep(-.5,.9,n.y)))
        ball(m,.10,stn(0xc8c4bc),M=TR(2.18*math.sin(a+.39),.80,2.18*math.cos(a+.39)),seg=9,rows=6)
    for i in range(4):a=TAU*i/4+.4;tb(m,[(.42*math.sin(a),2.50,.42*math.cos(a)),(.66*math.sin(a),2.42,.66*math.cos(a)),(.80*math.sin(a),1.62,.80*math.cos(a))],.024,0xc8f4ff,5,4,lambda co,n,t:C(0xcaf2ff))
    return m
def u_bell():
    m=M_('u_bell');c=0x6a4a2e
    for s in(-1,1):
        for z in(-.9,.9):bar3(m,(s*1.75,-.05,z),(s*1.20,3.5,z*.35),.14,vr(c,.1),8)
        box_(m,(.22,.24,2.3),(s*1.72,.16,0),c,bev=.03);box_(m,(.16,.18,1.4),(s*1.46,1.8,0),c,bev=.02)
    box_(m,(3.5,.30,.34),(0,3.55,0),0x7a5838,bev=.04)
    for s in(-1,1):patch(m,(-2.2,3.55,s*1.15),(2.2,3.55,s*1.15),(-2.2,4.5,0),(2.2,4.5,0),4,9,TM(0x8a6040),None,.05,3,.08,0x4a3222)
    [box_(m,(4.5,.12,.16),(0,4.52,0),0x5a3c26,bev=.03)];bigbell(m,(0,1.72,0),.78);ro(m,[(.12,0),(.13,.5)],(0,2.95,0),IR,8,irn());tb(m,[(.0,1.9,0),(.05,1.2,.05),(.02,.75,.02)],.030,0xd8c08a,6,3,CL(0xd8c08a));ball(m,.075,CL(0xc83a2a),M=TR(.02,.72,.02),seg=8,rows=6);return m
def u_drum():
    m=M_('u_drum');c=0x7a3a24;R=1.15
    for s in(-1,1):
        bar3(m,(s*.95,0,-.62),(s*.62,1.15,-.40),.10,0x5a3c26,8);bar3(m,(s*.95,0,.62),(s*.62,1.15,.40),.10,0x5a3c26,8);box_(m,(.14,.14,1.5),(s*.94,.10,0),0x5a3c26,bev=.02)
    box_(m,(2.3,.14,.14),(0,.55,-.55),0x5a3c26);box_(m,(2.3,.14,.14),(0,.55,.55),0x5a3c26);M=TR(0,2.05,0)@RX(math.pi/2)
    m.lathe([(R*.92,-.62),(R*1.06,-.30),(R*1.10,0),(R*1.06,.30),(R*.92,.62)],26,TM(c),M=M,caps=False,angle=50);m.lathe([(R*.92,-.62),(R*1.06,-.30),(R*1.10,0),(R*1.06,.30),(R*.92,.62)],26,TM(c),M=M,caps=False,angle=50);m.parts[-1][0].data.flip_normals()
    for q in(-1,1):m.lathe([(0,q*.66),(R*.90,q*.655),(R*.96,q*.60)][::q],26,lambda co,n,t:lerp(C(0xf0dcb4),C(0xc89a64),sstep(.55,1.05,math.hypot(co.x,co.y-2.05)/R)),M=M,caps=False,ao=.2);orient(m.parts[-1][0],V3(0,0,q));[ball(m,.045,brs(),M=M@TR(R*1.0*math.sin(TAU*i/16),q*.55,R*1.0*math.cos(TAU*i/16)),seg=6,rows=4) for i in range(16)]
    for i in range(12):a=TAU*i/12;tb(m,[tuple(M@V3(R*.98*math.sin(a),-.54,R*.98*math.cos(a))),tuple(M@V3(R*1.13*math.sin(a+.13),0,R*1.13*math.cos(a+.13))),tuple(M@V3(R*.98*math.sin(a+.26),.54,R*.98*math.cos(a+.26)))],.022,0xe8d8b0,5,2,CL(0xe8d8b0))
    [tb(m,[(s*1.5,.05,.9),(s*1.25,1.1,.75)],.05,0xc89a5c,7,1,TM(0xc89a5c)) for s in(-1,1)];[ball(m,.10,CL(0xf0e8d8),M=TR(s*1.24,1.14,.74),seg=9,rows=6) for s in(-1,1)];return m
def u_hive():
    m=M_('u_hive');box_(m,(3.0,.12,.9),(0,.62,0),0x8a6038);[box_(m,(.14,.62,.80),(x,.31,0),0x6a4628) for x in(-1.2,0,1.2)]
    for i,(x,s) in enumerate(((-1.0,.94),(0,1.05),(1.0,.9))):
        for k in range(7):y=.70+.125*k*s;r=(.44,.47,.46,.43,.37,.27,.12)[k]*s;m.tube([V3(x+r*math.sin(a),y,r*math.cos(a)) for a in [TAU*j/16 for j in range(17)]],.074*s,6,tag(_wd(vr(0xd8a848,.05),.6,1.2),5),angle=60,ao=.4)
        ro(m,[(.10*s,-.02),(.10*s,.10),(0,.12)],(x,.70+.80*s,0),0xc8983a,8,tag(_wd(0xc8983a),5));m.lathe([(0,0),(.075,0)],8,lambda co,n,t:C(0x2a1a0c),M=TR(x,.80,.505*s)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1))
    rn=random.Random(4);[ball(m,.028,PT((0xf0b820,0x3a2a14)[i%2]),M=TR(rn.uniform(-1.5,1.5),rn.uniform(1.0,2.0),rn.uniform(-.2,.9)),seg=5,rows=4) for i in range(9)];return m
def u_sledge():
    m=M_('u_sledge');c=0x8a5a34
    for s in(-1,1):tb(m,[(s*.46,.05,-1.35),(s*.46,.04,.7),(s*.46,.18,1.25),(s*.44,.62,1.50),(s*.40,.86,1.36)],.055,c,7,5,TM(c));[tb(m,[(s*.46,.06,z),(s*.42,.44,z)],.04,0x6a4628,6,1,TM(0x6a4628)) for z in(-1.1,-.4,.3,.9)];tb(m,[(s*.42,.44,-1.3),(s*.42,.46,1.1),(s*.40,.84,1.36)],.045,0x7a4e2c,6,4,TM(0x7a4e2c));tb(m,[(s*.42,.44,-1.3),(s*.44,1.15,-1.55)],.045,c,6,2,TM(c))
    [box_(m,(.96,.05,.16),(0,.50,-1.15+.27*i),vr(0x9a6a3c,.1)) for i in range(8)];tb(m,[(-.44,1.15,-1.55),(.44,1.15,-1.55)],.045,c,6,1,TM(c));tb(m,[(-.40,.86,1.36),(.40,.86,1.36)],.045,c,6,1,TM(c))
    m.loft([[V3(x,.54+h*(1-(x/.44)**2)*.9,z) for x in(-.44,-.22,0,.22,.44)] for z,h in((-1.0,.0),(-.8,.30),(-.1,.42),(.5,.34),(.8,.0))],CL(0xb8503a),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(0,1,0));[tb(m,[(-.46,.52,z),(0,.92,z),(.46,.52,z)],.02,0xe0c890,5,5,CL(0xe0c890)) for z in(-.55,.15)];return m
def u_bath():
    m=M_('u_bath');s=0xc8bca4
    ro(m,[(3.3,0),(3.3,.16),(2.95,.18),(2.95,.36),(2.62,.38),(2.6,.62),(2.25,.62),(2.2,.10),(0,.08)],(0,0,0),s,30,stn(s));m.lathe([(0,.50),(2.24,.50)],30,lambda co,n,t:lerp(C(0x5ac8d0),C(0xc8fbf4),.3+.4*noise(co,1.6)),caps=False,ao=0)
    for i in range(4):
        a=TAU*i/4+.785;x,z=2.72*math.sin(a),2.72*math.cos(a);ro(m,[(.30,.36),(.30,.52),(.20,.60),(.18,2.0),(.24,2.1),(.34,2.24),(.34,2.36)],(x,0,z),s,12,stn(s));lamp(m,(x,2.58,z),0xffb84a,0xfff2b8,1.7)
    for a in(0,1.9,3.6):x,z=2.45*math.sin(a),2.45*math.cos(a);ro(m,[(.12,0),(.17,.14),(.10,.30),(.13,.36)],(x,.62,z),0xa8623c,9,PT(0xa8623c))
    return m
def u_clock():
    m=M_('u_clock');b=0xa06048;c=0xd8c8a4
    ro(m,[(1.62,0),(1.62,.5),(1.42,.62),(1.36,.7)],(0,0,0),c,4,stn(c),RY(math.pi/4),angle=20);prism(m,St(n=4),2.0,2.0,.6,6.6,stn(b),None);[box_(m,(.26,5.8,.26),(x,3.6,z),c,paint=stn(c),bev=.03) for x in(-1,1) for z in(-1,1)];[ringb(m,St(n=4),2.0,2.0,y,.20,.22,c,paint=stn(c)) for y in(3.0,6.6)]
    prism(m,St(n=4),2.3,2.3,6.7,8.7,stn(0xc88a5a),None);ringb(m,St(n=4),2.3,2.3,8.75,.26,.28,c,paint=stn(c))
    for i in range(4):
        M=RY(math.pi/2*i)@TR(0,7.7,1.17);m.lathe([(0,.03),(.78,.03),(.80,.0)],24,lambda co,n,t:C(0xf8f0dc),M=M@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1));m.tube([M@V3(.82*math.sin(a),.82*math.cos(a),.03) for a in [TAU*k/24 for k in range(25)]],.06,6,GOLDP(),angle=60,ao=.3)
        [m.box((.05,.16,.02),PT(0x2a2430),bevel=0,M=M@RZ(-TAU*k/12)@TR(0,.66,.05),ao=0) for k in range(12)];m.box((.07,.46,.02),PT(0x2a2430),bevel=0,M=M@RZ(-5.2)@TR(0,.20,.06),ao=0);m.box((.05,.64,.02),PT(0x2a2430),bevel=0,M=M@RZ(-1.05)@TR(0,.29,.07),ao=0)
        wn(m,St(win='arch'),RY(math.pi/2*i)@TR(0,4.9,1.0),.6,1.1)
    ro(m,[(1.85,0),(1.55,.35),(.70,1.7),(.10,2.6),(0,2.7)],(0,8.85,0),0x3a5a78,4,tag(_wd(0x3a5a78),2),RY(math.pi/4),angle=20);finial(m,(0,11.45,0),.6);dor(m,1.02,2.0,1.0,0x5a3a26,c);return m
def u_slip():        # a ship half built, on the slope it will go down
    m=M_('u_slip');c=0xc89a60;L=8.6
    for s in(-1,1):tb(m,[(s*.9,.85,-5.4),(s*.9,.15,5.6)],.16,0x6a4a30,7,1,TM(0x6a4a30))
    [box_(m,(2.6,.20,.30),(0,.66-.062*(z+5),z),0x5a3c26,bev=.03) for z in(-4.6,-3,-1.4,.2,1.8,3.4,5.0)];tb(m,[(0,1.15,-4.3),(0,.85,0),(0,1.0,3.4),(0,2.0,4.6),(0,3.6,5.2)],.15,0x9a6a3c,8,5,TM(0x9a6a3c));tb(m,[(0,1.1,-4.3),(0,2.4,-4.6),(0,3.7,-4.7)],.15,0x9a6a3c,8,3,TM(0x9a6a3c))
    f=lambda z:1.95*max(.05,(1-abs((z+.4)/5.0)**2.6))
    for i in range(9):
        z=-3.9+i*.98;w=f(z);h=3.1+.10*(z*.4)**2
        for s in(-1,1):tb(m,[(0,.95,z),(s*w*.70,1.25,z),(s*w,2.1,z),(s*w*1.04,h,z)],.075,vr(c,.06),6,4,TM(vr(c,.06)))
    for u,y in enumerate((1.18,1.48,1.82,2.16)):
        for s in(-1,1):
            z1=(4.2,3.4,1.6,-.6)[u];P=[V3(s*f(z)*(.62,.82,.95,1.02)[u]*1.05+s*.05,y+.02*(z*.4)**2+.05*abs(z),z) for z in [lerp(-4.2,z1,k/8) for k in range(9)]];m.loft([[p,p+V3(s*.05,.30,0)] for p in P],TM(vr(0xb88850,.08)),closed=False,caps=False,angle=40);orient(m.parts[-1][0],V3(s,0,0));m.loft([[p,p+V3(s*.05,.30,0)] for p in P],TM(0x8a6238),closed=False,caps=False,angle=40);orient(m.parts[-1][0],V3(-s,0,0))
    for s in(-1,1):[bar3(m,(s*3.1,0,z),(s*(f(z)+.1),1.9,z),.075,0x7a5636,7) for z in(-2.6,.2,2.6)];[bar3(m,(s*2.7,0,z),(s*2.7,2.6,z),.07,0x6a4a30,7) for z in(-3,0,3)];box_(m,(.62,.06,6.6),(s*2.55,2.0,0),0xa87a48)
    [box_(m,(.22,.22,1.9),(2.2+.24*i,.12,4.6),vr(c,.1),RY(.2)) for i in range(3)];return m
def u_kites():
    m=M_('u_kites');rn=random.Random(3);tb(m,[(0,-.1,0),(.03,3.4,0),(0,6.6,0)],lambda u:.12-.05*u,0x8a5a34,8,3,TM(0x8a5a34));ro(m,[(.42,0),(.46,.12),(.30,.34),(.16,.40)],(0,0,0),0x9a948c,10,stn(0x9a948c));ro(m,[(.14,0),(.20,.04),(.14,.10)],(0,6.55,0),GOLD,10,GOLDP())
    for i,(a,d,h,c,e) in enumerate(((.4,3.4,9.2,0xd83a2e,0xf4e4b0),(2.5,2.8,10.4,0x3a6ab8,0xf0f0f0),(4.5,3.2,8.4,0xe8a020,0x7a2a5a))):
        x,z=d*math.sin(a),d*math.cos(a);tb(m,[(0,6.5,0),(x*.55,(6.5+h)/2-.5,z*.55),(x,h,z)],.012,0xf0ead8,4,5,PT(0xf0ead8));M=TR(x,h,z)@RY(a+.6)@RX(-.35);Q=[(0,.95,0),(.62,.15,0),(0,-.85,0),(-.62,.15,0)]
        for q in(1,-1):[quad(m,[M@V3(*Q[j]),M@V3(*Q[(j+1)%4]),M@V3(0,.12,.10)],CL((c,e)[j%2]),up=tuple(M.to_3x3()@V3(0,0,q)),ao=0) for j in range(4)]
        tb(m,[tuple(M@V3(0,.95,0)),tuple(M@V3(0,-.85,0))],.018,0x5a4028,4,1);tb(m,[tuple(M@V3(-.62,.15,0)),tuple(M@V3(.62,.15,0))],.018,0x5a4028,4,1);T=[M@V3(.12*math.sin(k*1.4),-.85-.34*k,.05*k) for k in range(7)];m.tube(T,.012,4,PT(0xf0ead8),angle=60,ao=0);[quad(m,[p+V3(-.15,.06,0),p+V3(.15,-.06,0),p+V3(.15,.06,0),p+V3(-.15,-.06,0)],CL((c,e)[k%2]),up=(0,0,q),ao=0) for k,p in enumerate(T[1:]) for q in(1,-1)]
    return m
def u_skull():         # what is left of something that was as big as a house
    m=M_('u_skull');B=lambda co,n,t:lerp(C(0x9a8a70),C(0xf2e8d2),sstep(-.7,.9,n.y*.7+n.z*.3+.1))*(1+.10*noise(co,3))
    def deform(v,a):return V3(v.x*(1-.10*max(0,v.z)),v.y*(1+.12*max(0,v.z)),v.z)
    ball(m,1.0,tag(B,8),M=TR(0,1.25,-.75)@Matrix.Diagonal((1.45,1.20,1.35,1)),seg=20,rows=13);m.loft([[V3(x*w,y0+(y1-y0)*v,z) for x,v in((-1,.15),(-.92,.62),(-.55,.95),(0,1.05),(.55,.95),(.92,.62),(1,.15),(.6,0),(-.6,0))] for z,w,y0,y1 in((-.4,1.25,.45,1.95),(.5,1.02,.42,1.62),(1.5,.80,.38,1.28),(2.3,.66,.34,1.02),(2.75,.40,.40,.80))],tag(B,8),angle=60)
    for s in(-1,1):
        ro(m,[(0,.02),(.42,.05),(.52,-.02)],(s*.92,1.42,.10),0,14,lambda co,n,t:C(0x1c1612),RY(s*.95)@RX(math.pi/2),caps=False,ao=0);m.tube([V3(s*.95+.50*math.cos(a)*.6*1,1.42+.50*math.sin(a),.16+.50*math.cos(a)*-.75*s*1) for a in [TAU*k/14 for k in range(15)]],.10,6,tag(B,8),angle=60)
        tb(m,[(s*1.0,2.0,-.9),(s*1.9,2.8,-1.2),(s*2.7,3.2,-.8),(s*3.2,3.9,.1)],lambda u:.30*(1-u)**.8+.03,0,9,6,tag(lambda co,n,t:lerp(C(0x5a4a3a),C(0xe0d2b4),sstep(1.2,3.0,abs(co.x)))*lerp(.7,1.1,sstep(-.5,.9,n.y)),8));m.lathe([(0,.0),(.13,.0)],8,lambda co,n,t:C(0x1c1612),M=TR(s*.22,.92,2.74)@RX(math.pi/2-.4),caps=False,ao=0)
        for i in range(6):z=.6+.40*i;w=(1.0,.95,.88,.82,.75,.62)[i];ro(m,[(.10,0),(.085,-.18),(.04,-.40),(0,-.52)][::-1],(s*w*.88,.46,z),0,7,lambda co,n,t:C(0xf6eeda)*lerp(.8,1.1,sstep(-.5,.9,n.y)))
    m.loft([[V3(x*w,y,z) for x,y in((-1,.0),(-1,.22),(-.62,.26),(0,.06),(.62,.26),(1,.22),(1,0))] for z,w in((-.6,1.1),(.6,1.0),(1.8,.74),(2.7,.40))],tag(B,8),angle=50);turf(m,(0,0,.6),14,2.2,.2);return m
def u_blocks():
    m=M_('u_blocks');c=0xc8bca4;rn=random.Random(5)
    for (x,y,z,a,w,h,d) in((-1.3,0,0,.05,1.5,.85,1.0),(.45,0,.1,-.06,1.6,.85,1.0),(-.45,.86,.05,.02,1.5,.80,.95),(2.2,0,-.3,.35,1.2,.75,.9),(1.9,0,1.3,-.4,1.0,.6,.8),(-2.3,0,1.2,.6,.9,.55,.7)):box_(m,(w,h,d),(x,y+h/2,z),c,RY(a),paint=stn(vr(c,.08)),bev=.05)
    for x,z in((-.9,1.5),(.4,1.9),(1.0,-1.2)):rocky(m,(x,-.04,z),(.26,.18,.22),vr(0xb8ac94),int(x*7+9),7,4)
    tb(m,[(-.6,.05,1.7),(.1,.7,1.0)],.04,0x7a5636,6,1,TM(0x7a5636));box_(m,(.16,.12,.30),(.14,.74,.98),IR,RY(.6),paint=irn());[tb(m,[(-.45+s*.45,.86,.56),(-.45+s*.45,1.68,.55),(-.45+s*.45,1.68,-.45)],.03,0xd8c08a,5,1,CL(0xd8c08a)) for s in(-1,1)];return m
def u_pole():        # the pole of the fair, with its ribbons
    m=M_('u_pole');tb(m,[(0,-.1,0),(0,3.4,0),(0,7.2,0)],lambda u:.13-.05*u,0xf0e8d8,9,2,lambda co,n,t:C((0xf4ecdc,0xd8483a)[int((co.y*1.6+math.atan2(co.x,co.z)/TAU)%1<.42)])*lerp(.7,1.1,sstep(-.6,.9,n.z)));finial(m,(0,7.15,0),.55)
    m.tube([V3(.85*math.sin(a),6.5+.05*math.sin(a*3),.85*math.cos(a)) for a in [TAU*i/20 for i in range(21)]],.09,6,lambda co,n,t:C(0x4a8a3c)*lerp(.6,1.2,sstep(-.5,.9,n.y)),angle=60);[flw(m,(.88*math.sin(a),6.48,.88*math.cos(a)),(0xf0d040,0xf07ab0,0xffffff,0xe05040)[i%4],2.4,.08,i) for i,a in enumerate([TAU*k/12 for k in range(12)])];[tb(m,[(0,7.0,0),(.8*math.sin(a),6.52,.8*math.cos(a))],.015,0xd8c08a,4,1) for a in(0,2.1,4.2)]
    for i in range(8):
        a=TAU*i/8;c=(0xd8483a,0xf0c040,0x3a78c8,0x4aa85a)[i%4];P=[V3(r*math.sin(a+.22*math.sin(v*4)),y,r*math.cos(a+.22*math.sin(v*4))) for r,y,v in [(lerp(.85,3.0,v**1.3),lerp(6.5,.55,v),v) for v in [k/8 for k in range(9)]]];S=V3(math.cos(a),0,-math.sin(a))*.07
        for q in(1,-1):m.loft([[p-S,p+S] for p in P],CL(c),closed=False,caps=False,angle=60,ao=0);orient(m.parts[-1][0],V3(math.sin(a),.4,math.cos(a))*q)
    return m
def u_glass():
    m=M_('u_glass');c=0x6a4628;[box_(m,(.10,1.9,.42),(x,.95,0),c) for x in(-1.3,0,1.3)];[box_(m,(2.8,.06,.46),(0,y,0),0x8a6038) for y in(.45,1.05,1.65)];rn=random.Random(8);G=(0x3ac0d8,0xe85a8a,0x6ad85a,0xf0b030,0x8a6ae8,0xf0f8ff)
    for y in(.48,1.08,1.68):
        for i in range(9):x=-1.18+.295*i;g=G[rn.randrange(6)];s=rn.uniform(.8,1.2);P=(lambda co,n,t,g=g:lerp(C(g),C(0xffffff),.62*sstep(.55,1,n.y*.5+n.x*.4+n.z*.6)));ro(m,[(0,0),(.10*s,.01),(.12*s,.12*s),(.05*s,.24*s),(.045*s,.34*s),(.065*s,.36*s)] if i%3 else [(0,0),(.075*s,.01),(.13*s,.10*s),(.13*s,.20*s),(.10*s,.27*s),(.11*s,.29*s)],(x,y,rn.uniform(-.06,.06)),g,10,P)
    return m
# goods set out on a stall: they stand on its table (2.4 by .9, the top at .82)
def tray(m,x,z,w,d,c=0x9a6e40):
    box_(m,(w,.05,d),(x,.85,z),c);[box_(m,(w,.13,.035),(x,.90,z+s*(d/2)),c) for s in(-1,1)];[box_(m,(.035,.13,d),(x+s*(w/2),.90,z),c) for s in(-1,1)]
def u_veg():
    m=M_('u_veg');rn=random.Random(2)
    for i,(c,r) in enumerate(((0xd8382a,.075),(0xe89028,.085),(0x5aa03a,.11),(0xe8c040,.07))):
        x=-.92+.61*i;tray(m,x,.05,.56,.74)
        for j in range(4):
            for k in range(3 if r<.1 else 2):ball(m,r*rn.uniform(.9,1.1),lambda co,n,t,c=c:lerp(C(c),C(0xfff4d0),.30*sstep(.5,1,n.y))*lerp(.66,1.08,sstep(-.6,.6,n.y)),M=TR(x-.17+.17*k+rn.uniform(-.02,.02),.93+(.05 if (j+k)%2 else 0),-.22+.17*j),seg=8,rows=6)
    return m
def u_fish():
    m=M_('u_fish');rn=random.Random(3);[tray(m,x,.05,1.1,.74,0x7a8a94) for x in(-.6,.6)]
    for i in range(12):
        x=-1.0+.185*i;c=(0x8ab0c4,0xc8d0d4,0x6a94a8,0xe0a48a)[i%4];z=rn.uniform(-.03,.08);M=TR(x,.95,z)@RY(rn.uniform(-.12,.12));m.loft([[M@V3(w*math.cos(a),h*math.sin(a),zz) for a in [TAU*k/7 for k in range(7)]] for zz,w,h in((-.30,.008,.05),(-.24,.02,.02),(-.08,.055,.045),(.10,.062,.050),(.22,.035,.032),(.28,.008,.008))],lambda co,n,t,c=c:lerp(C(c),C(0xf4f8fa),sstep(.1,-.7,n.y)*.8)*lerp(.8,1.15,sstep(-.4,.9,n.y)),angle=60);ball(m,.011,PT(0x141414),M=M@TR(.035,.025,.17),seg=5,rows=4)
    return m
def u_cloths():
    m=M_('u_cloths');G=(0xb8382e,0x2f6aa8,0xe0b040,0x4a8a4a,0x7a4a9a,0xe8dcc8,0x2f8a88,0xd87a3a)
    for i in range(6):x=-.95+.38*i;m.lathe([(0,-.36),(.13,-.36),(.13,.36),(0,.36)],10,CL(G[i]),M=TR(x,.96,0)@RX(math.pi/2),angle=40);m.lathe([(0,.362),(.13,.362)],10,CL(G[i],.5,.9),M=TR(x,.96,0)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1))
    for i in range(3):x=-.76+.76*i;m.lathe([(0,-.36),(.13,-.36),(.13,.36),(0,.36)],10,CL(G[(i+5)%8]),M=TR(x,1.19,0)@RX(math.pi/2),angle=40)
    m.loft([[V3(x,y,z) for y,z in((.84,.30),(.84,.47),(.62,.50),(.30,.52))] for x in(-.5,-.2,.1,.4)],CL(0xe0b040),closed=False,caps=False,angle=40);orient(m.parts[-1][0],V3(0,0,1));return m
def u_pots():
    m=M_('u_pots');rn=random.Random(6)
    for i,(x,z,s,c) in enumerate(((-1.0,0,1.1,0xb8623a),(-.6,.18,.8,0x3a78a8),(-.62,-.2,.95,0xd8a060),(-.18,0,1.2,0x8a4a30),(.25,.2,.75,0xe8d8b8),(.28,-.18,.95,0x4a8a78),(.7,0,1.1,0xc87a48),(1.05,.15,.8,0x7a3a5a))):ro(m,[(.0,0),(.10*s,.01),(.17*s,.14*s),(.15*s,.28*s),(.08*s,.36*s),(.11*s,.42*s),(.08*s,.42*s),(.05*s,.34*s)],(x,.83,z),c,12,PT(c));m.lathe([(.172*s,.13*s),(.176*s,.16*s),(.172*s,.19*s)],12,PT(0xf0e4c8),M=TR(x,.83,z),caps=False,ao=0) if i%2==0 else 0
    return m
def u_loaves():
    m=M_('u_loaves');rn=random.Random(7);[tray(m,x,.05,.74,.74,0xb08a58) for x in(-.82,0,.82)]
    for i in range(3):
        for j in range(6):x=-.82+.82*i+(-.18 if j%2 else .18);z=-.22+.24*(j//2);k=i;M=TR(x,.93,z)@RY(rn.uniform(-.3,.3))@Matrix.Diagonal(((1.55,.72,.85),(1,.80,1),(1.9,.55,.62))[k]+(1,));ball(m,.095,lambda co,n,t:lerp(C(0xa8622a),C(0xecbc70),sstep(-.3,.9,n.y)),M=M,seg=10,rows=7);[m.box((.012,.012,.10),PT(0xf4dca4),bevel=0,M=TR(x-.05+.05*q,.93+.066,z)@RY(.4),ao=0) for q in range(3)] if k!=1 else 0
    return m
# ================================================================ the Dead Fleet =============================================
BLK=0x2c2830;GH=(0x2aa07a,0xc8ffe8)
def rag(m,P,c0=0x0c0b10,c1=0x3c3a46):       # torn black sailcloth from a grid of points
    f=lambda k:(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.6,.9,n.z*.6*k+n.y*.6))*(1+.16*noise(co,3)))
    for q in(1,-1):m.loft([list(r) for r in P],tag(f(q),4),closed=False,caps=False,angle=60,ao=.3);orient(m.parts[-1][0],V3(0,0,q))
def ghost(m,p,s=1.0):       # a lamp with something green alive in it
    ro(m,[(0,0),(.12*s,0),(.17*s,.09*s),(.05*s,.12*s)],p,BLK,6,irn(0x3a3844),angle=20);glow(m,ro(m,[(.03*s,.09*s),(.155*s,.13*s),(.17*s,.24*s),(.13*s,.36*s),(.03*s,.42*s)],p,0,8,lambda co,n,t:lerp(C(GH[1]),C(GH[0]),sstep(.0,.20*s,abs(co.y-p[1]-.25*s))),angle=60));ro(m,[(.17*s,.40*s),(.13*s,.46*s),(.03*s,.58*s),(0,.60*s)],p,BLK,6,irn(0x3a3844),angle=20)
    for i in range(6):a=TAU*(i+.5)/6;tb(m,[(p[0]+.165*s*math.sin(a),p[1]+.07*s,p[2]+.165*s*math.cos(a)),(p[0]+.185*s*math.sin(a),p[1]+.25*s,p[2]+.185*s*math.cos(a)),(p[0]+.15*s*math.sin(a),p[1]+.42*s,p[2]+.15*s*math.cos(a))],.014*s,BLK,4,2,irn(0x2a2830))
def hl_sail():        # strung from two masts across a street: seven metres of black sail with room to walk under it
    m=M_('hl_sail');rn=random.Random(3)
    for s in(-1,1):tb(m,[(s*3.75,-.3,0),(s*3.7,4.2,.05),(s*3.62,9.9,.0)],lambda u:.19-.08*u,BLK,9,3,TM(BLK));ro(m,[(.30,0),(.34,.10),(.24,.42),(.18,.46)],(s*3.75,0,0),0x3a3842,9,irn(0x3a3842));[m.tube([V3(s*3.72+.20*math.sin(a),y+.03*k,.20*math.cos(a)) for k,a in enumerate([TAU*i/9 for i in range(19)])],.03,5,CL(0x8a8270),angle=60,ao=.3) for y in(1.7,5.2)];tb(m,[(s*3.62,9.7,0),(s*3.9,4.8,1.5),(s*3.95,.1,2.4)],.022,0x8a8270,5,1,CL(0x8a8270));tb(m,[(s*3.62,9.7,0),(s*3.9,4.8,-1.5),(s*3.95,.1,-2.4)],.022,0x8a8270,5,1,CL(0x8a8270))
    tb(m,[(-4.4,8.7,.12),(0,8.92,.2),(4.4,8.7,.12)],lambda u:.12-.05*abs(u-.5)*2,BLK,8,5,TM(BLK));R=[];N=16
    for i in range(N+1):u=i/N;x=-3.45+6.9*u;b=5.6+.9*rn.random()*(i%2)+.7*abs(u-.5)**1.5;R.append([V3(x*(1-.04*k/6),lerp(8.65,b,k/6),.20+.75*math.sin(math.pi*min(1,k/6*.95+.05))*(.75+.25*math.sin(u*11))) for k in range(7)])
    rag(m,R);[tb(m,[(-3.4+.85*i,8.8,.14),(-3.4+.85*i,8.6,.32)],.03,0x8a8270,5,1,CL(0x8a8270)) for i in range(9)]
    for x in(-1.7,1.9):tb(m,[(x,8.65,.2),(x,7.6,-.12),(x,6.5,-.16)],.014,0x4a4852,4,2,irn(0x4a4852));ghost(m,(x,5.9,-.16),1.25)
    return m
def hl_bell():        # the curfew bell, hung in the ribs of a ship
    m=M_('hl_bell')
    for z in(-1.0,1.0):
        for s in(-1,1):tb(m,[(s*1.7,-.1,z),(s*2.0,1.5,z*.95),(s*1.5,3.4,z*.7),(s*.25,4.7,z*.2)],lambda u:.17-.05*u,BLK,8,6,TM(vr(BLK,.1)))
    tb(m,[(0,4.6,-1.3),(0,4.75,0),(0,4.6,1.3)],.16,BLK,8,3,TM(BLK));bigbell(m,(0,2.05,0),1.0);[ob for ob in ()];ro(m,[(.10,0),(.10,1.3)],(0,3.45,0),IR,7,irn(0x3a3844));tb(m,[(0,2.2,0),(.12,1.3,.1),(.05,.6,.1)],.035,0x8a8270,6,3,CL(0x8a8270));skull(m,(0,4.75,1.35),2.0,RY(0));[ghost(m,(s*1.5,2.6,.72),1.0) for s in(-1,1)];earth(m,2.3,.16,1.6,0x2a2624,0x4a443c,4);return m
def hl_drape():       # black cloth and a skull, hung on the front of a house. Its top edge is at nought
    m=M_('hl_drape');tb(m,[(-1.0,0,.10),(1.0,0,.10)],.05,BLK,7,1,TM(BLK));rn=random.Random(5);N=8;R=[[V3(-.82+1.64*i/N,lerp(-.02,-2.7-.45*rn.random()*(i%2)-(.35 if i in(3,4,5) else 0),k/6),.13+.07*math.sin(k*1.1+i*.9)*(k/6)) for k in range(7)] for i in range(N+1)];rag(m,R,0x121016,0x45424f)
    m.lathe([(0,.0),(.42,.0)],16,lambda co,n,t:C(0x8fb8a8)*(1+.1*noise(co,6)),M=TR(0,-1.15,.215)@RX(math.pi/2)@Matrix.Diagonal((.86,1,1,1)),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1));[(m.lathe([(0,0),(r,0)],9,lambda co,n,t:C(0x121016),M=TR(x,y,.225)@RX(math.pi/2),caps=False,ao=0),orient(m.parts[-1][0],V3(0,0,1))) for x,y,r in((-.16,-1.10,.115),(.16,-1.10,.115),(0,-1.30,.05))];m.box((.40,.20,.01),lambda co,n,t:C(0x8fb8a8),bevel=0,M=TR(0,-1.52,.215),ao=0);[m.box((.02,.18,.01),lambda co,n,t:C(0x121016),bevel=0,M=TR(-.12+.08*i,-1.53,.222),ao=0) for i in range(4)]
    return m
def hl_watch():       # a mast with a nest, from which the streets are watched
    m=M_('hl_watch');tb(m,[(0,-.3,0),(.06,3.5,0),(.0,9.4,.0)],lambda u:.24-.12*u,BLK,9,4,TM(BLK));ro(m,[(.55,0),(.62,.16),(.40,.55),(.26,.62)],(0,0,0),0x3a3842,10,irn(0x3a3842));ro(m,[(.30,0),(.66,.18),(.76,.95),(.70,.95),(.60,.24),(0,.22)],(0,6.2,0),0x3e3632,12,TM(0x3e3632));m.tube([V3(.77*math.sin(a),6.95,.77*math.cos(a)) for a in [TAU*i/18 for i in range(19)]],.05,6,irn(0x3a3844),angle=60)
    for i in range(14):y=.7+.40*i;tb(m,[(-.32,y,.2),(.32,y,.2)],.028,0x5a4a40,5,1,TM(0x5a4a40))
    for s in(-1,1):tb(m,[(s*.32,.4,.2),(s*.30,6.3,.24)],.022,0x8a8270,5,1,CL(0x8a8270));tb(m,[(0,9.0,0),(s*1.2,4.0,-1.2),(s*2.0,.05,-2.0)],.02,0x8a8270,4,1,CL(0x8a8270))
    tb(m,[(-1.5,8.3,.1),(1.5,8.3,.1)],.07,BLK,7,1,TM(BLK));rn=random.Random(9);R=[[V3(-1.3+2.6*i/8,lerp(8.25,7.2-.7*rn.random(),k/3),.2+.18*math.sin(k+i)) for k in range(4)] for i in range(9)];rag(m,R);ghost(m,(0,9.5,0),1.5);return m
def hl_net():         # net and weed over a wall's edge: 3.4 wide, from nought down
    m=M_('hl_net');rn=random.Random(4);P=lambda u,v:(-1.7+3.4*u,-.05-2.3*v*(.7+.3*math.sin(u*7+1)),.16+.12*math.sin(v*3+u*5));[tb(m,[P(u,v/5) for v in range(6)],.018,0x8a7a58,4,2,CL(0x8a7a58)) for u in [i/11 for i in range(12)]];[tb(m,[P(i/11,v) for i in range(12)],.018,0x8a7a58,4,1,CL(0x8a7a58)) for v in(.15,.35,.55,.75,.95)];[ball(m,.09,PT((0xb8503a,0xd8c8a0)[i%2]),M=TR(*P(i/7,.98)),seg=8,rows=6) for i in range(8)]
    for i in range(16):u=rn.random();v=rn.uniform(.1,.7);p=P(u,v);L=rn.uniform(.5,1.3);tb(m,[p,(p[0]+.05,p[1]-L*.5,p[2]+.10),(p[0]-.03,p[1]-L,p[2]+.04)],lambda q:.05*(1-.7*q),(0x2f5a3a,0x4a7a44,0x24483a)[i%3],4,3,PT((0x2f5a3a,0x4a7a44,0x24483a)[i%3]))
    return m
def hl_oars():        # benches and oars set out in the street, where the pressed crews learn to row
    m=M_('hl_oars');[box_(m,(1.7,.10,.42),(0,.50,z),0x3e3632) for z in(-1.4,-.2,1.0)];[box_(m,(.14,.50,.36),(s*.7,.25,z),0x332c2a) for z in(-1.4,-.2,1.0) for s in(-1,1)]
    for z in(-1.1,.1,1.3):
        for s in(-1,1):tb(m,[(s*.30,1.0,z),(s*1.4,.72,z+.05),(s*2.7,.22,z+.1)],.045,0x6a5c50,6,1,TM(0x6a5c50));m.box((.62,.03,.22),TM(0x6a5c50),bevel=.01,M=TR(s*2.95,.13,z+.1)@RZ(-s*.36));post(m,s*1.35,z+.05,0,.72,.05,0x332c2a)
    skull(m,(0,.62,1.85),1.6);tb(m,[(-.9,.05,1.9),(-.9,1.6,1.9)],.06,BLK,7,1,TM(BLK));ghost(m,(-.9,1.6,1.9),1.0);return m
# ================================================================ the Combine ================================================
PL=0xb08a5a
def boards(m,w,h,p,c=PL,n=None,R=None,vert=0):       # a face of boards standing at p
    n=n or max(3,round((w if vert else h)/.30));M=TR(*p)@(R or I4)
    for i in range(n):k=vr(c,.12);m.box((w/n-.02,h,.06) if vert else (w,h/n-.02,.06),TM(k),bevel=.008,segs=1,M=M@(TR(-w/2+w*(i+.5)/n,h/2,0) if vert else TR(0,h*(i+.5)/n,0)))
def coinp(m,M,r):          # the Combine's mark: a coin with a pick across it
    ro(m,[(r*.86,0),(r,.02),(r,.05),(r*.86,.07),(0,.055)],(0,0,0),GOLD,20,GOLDP(),None) if 0 else None;ob=m.lathe([(0,.055),(r*.84,.055),(r*.88,.075),(r,.07),(r,.0)],22,GOLDP(),M=M@RX(math.pi/2),caps=False,angle=40);m.box((r*.14,r*1.35,.05),TM(0x5a3c26),bevel=.008,M=M@TR(0,0,.09)@RZ(.7));tb(m,[tuple(M@RZ(.7)@V3(-r*.52,r*.42,.10)),tuple(M@RZ(.7)@V3(0,r*.62,.10)),tuple(M@RZ(.7)@V3(r*.52,r*.42,.10))],r*.075,IR,6,4,irn(0x5a5a68))
def hg_front():       # the false front that goes up over a door: six wide, from the eaves (nought) up, with its props behind
    m=M_('hg_front');boards(m,6.0,1.9,(0,-.35,0));boards(m,3.6,.75,(0,1.55,0));box_(m,(6.3,.16,.26),(0,1.58,.02),0x7a5230);box_(m,(3.9,.16,.28),(0,2.36,.02),0x7a5230);[box_(m,(.12,1.9,.12),(x,.6,-.09),0x6a4628) for x in(-2.8,-1,1,2.8)];[bar3(m,(x,1.2,-.05),(x,-.2,-1.5),.05,0x6a4628) for x in(-2.4,2.4)]
    plate(m,[(-2.1,-.42),(2.1,-.42),(2.1,.42),(-2.1,.42)],0,.06,PT(0x24504a),M=TR(0,.72,.05),bevel=.02);[box_(m,(w,h,.10),(x,y,.09),GOLD,paint=GOLDP()) for w,h,x,y in((4.3,.07,0,1.15),(4.3,.07,0,.29),(.07,.9,-2.12,.72),(.07,.9,2.12,.72))];coinp(m,TR(-1.55,.72,.10),.30);[box_(m,(w,.10,.02),(x,.72+y,.12),0xf4e4b0,paint=flat3(0xf4e4b0),bev=0) for w,x,y in((2.2,.35,.16),(2.6,.45,-.02),(1.7,.15,-.20))];coinp(m,TR(0,1.98,.05),.24);return m
def hg_meter():       # where the well was
    m=M_('hg_meter');ro(m,[(.95,0),(1.0,.10),(.92,.16),(0,.17)],(0,0,0),0x8a867c,12,stn(0x8a867c));ro(m,[(.34,.15),(.34,.24),(.17,.30),(.16,1.5),(.22,1.56),(.22,1.66),(.05,1.8),(0,1.95)],(0,0,0),0x2f5a52,12,irn(0x3a7a6a,1.3));tb(m,[(0,1.2,.12),(0,1.24,.42),(0,1.02,.56)],.055,0x2f5a52,8,4,irn(0x3a7a6a,1.3));tb(m,[(.0,1.62,-.1),(.0,1.85,-.45),(.0,1.35,-.95)],.04,IR,7,4,irn())
    box_(m,(.42,.52,.30),(.48,1.02,.05),IR,paint=irn(0x4a4a56),bev=.02);m.lathe([(0,.0),(.13,.0)],16,lambda co,n,t:C(0xf4eeda),M=TR(.48,1.12,.205)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1));m.box((.015,.11,.01),PT(0xc02a1a),bevel=0,M=TR(.48,1.12,.215)@RZ(-.7)@TR(0,.045,0),ao=0);box_(m,(.14,.03,.02),(.48,.90,.21),0,paint=flat3(0x141414),bev=0);post(m,-.75,0,.1,2.3,.055,0x6a4628);boards(m,.9,.62,(-.75,1.62,.08),0xd8c49a,2);[coinp(m,TR(-1.0+.165*i,1.93,.12),.07) for i in range(4)];ro(m,[(.17,0),(.22,.26),(.20,.26),(.15,.03)],(0,.17,.62),0x8a8a94,10,irn(0x8a8a94));return m
def hg_booth():       # pay here: a hut, and a bar across the way
    m=M_('hg_booth');boards(m,1.9,2.1,(-3.2,.12,.95),PL,None,None,1);boards(m,1.9,2.1,(-3.2,.12,-.95),PL,None,None,1);boards(m,1.9,2.1,(-4.15,.12,0),PL,None,RY(math.pi/2),1);boards(m,1.9,.95,(-2.25,.12,0),PL,None,RY(math.pi/2),1);box_(m,(.10,.10,1.9),(-2.25,2.17,0),0x6a4628);box_(m,(.45,.06,1.7),(-2.10,1.10,0),0x7a5230);box_(m,(2.1,.12,2.1),(-3.2,.06,0),0x6a4628)
    for s in(-1,1):patch(m,(-4.5,2.12,s*1.3),(-1.9,2.12,s*1.3),(-4.5,2.75,0),(-1.9,2.75,0),4,8,TM(0x7a6a5a),None,.05,2,.06,0x4a3222)
    post(m,-1.9,1.35,-.1,1.35,.12,0x5a4028);post(m,2.9,1.35,-.1,1.05,.11,0x5a4028);m.tube([V3(lerp(-2.6,3.1,i/26),lerp(1.12,1.0,i/26),1.35) for i in range(27)],.075,8,lambda co,n,t:C((0xf4ecdc,0xc8322a)[int((co.x*1.1)%1<.5)])*lerp(.7,1.12,sstep(-.6,.9,n.y)),angle=60);box_(m,(.55,.40,.36),(-2.7,1.12,1.35),0x4a4a56,paint=irn(0x4a4a56),bev=.03)
    post(m,-4.4,1.45,-.1,2.9,.07,0x6a4628);boards(m,1.5,.85,(-4.4,2.0,1.55),0xd8c49a,3);coinp(m,TR(-4.4,2.42,1.60),.26);lamp(m,(-1.9,1.62,1.35),0xffb84a,0xfff2b8,1.4);box_(m,(.34,.26,.24),(-2.15,1.26,-.4),GOLD,paint=irn(0x8a6a2a),bev=.02);return m
def hg_tank():        # the Combine's water
    m=M_('hg_tank');T=TM(0x9a6e42)
    for x in(-1,1):
        for z in(-1,1):bar3(m,(x*1.5,-.1,z*1.5),(x*1.05,4.2,z*1.05),.13,0x6a4a2e,8)
    for y,k in((1.3,1.38),(2.8,1.2)):
        for s in(-1,1):bar3(m,(-k,y,s*k),(k,y,s*k),.07,0x7a5636);bar3(m,(s*k,y,-k),(s*k,y,k),.07,0x7a5636);bar3(m,(-k*1.0,y-1.1,s*k*1.07),(k*.93,y+1.3,s*k*.93),.045,0x7a5636,6)
    box_(m,(3.0,.16,3.0),(0,4.25,0),0x6a4a2e);n=22
    for i in range(n):a=TAU*i/n;box_(m,(.46,2.5,.09),(1.52*math.sin(a),5.6,1.52*math.cos(a)),vr(0xa87a48,.09),RY(a),bev=.01)
    [m.lathe([(1.58,y-.05),(1.61,y),(1.58,y+.05)],24,irn(0x4a4a56),caps=False) for y in(4.7,5.6,6.5)];ro(m,[(1.85,0),(1.5,.35),(.4,1.05),(0,1.2)],(0,6.85,0),0x6a5a4a,14,TM(0x7a6450),angle=30);finial(m,(0,7.95,0),.4);tb(m,[(1.55,4.6,0),(2.1,4.0,0),(2.15,1.3,0),(2.4,1.1,0)],.075,IR,8,4,irn(0x4a4a56));coinp(m,TR(0,5.7,1.60),.62);boards(m,1.6,.5,(0,3.4,1.42),0xd8c49a,2);[coinp(m,TR(-.45+.30*i,3.65,1.46),.105) for i in range(4)];return m
def hg_sign():        # a board as big as a barn door
    m=M_('hg_sign');[post(m,x,0,-.1,3.7,.11,0x6a4628) for x in(-1.7,1.7)];[bar3(m,(x,2.4,0),(x,.0,-1.3),.07,0x6a4628) for x in(-1.7,1.7)];boards(m,4.2,2.3,(0,1.35,.12),0xe0cc9e,8);[box_(m,(4.4,.12,.14),(0,y,.14),0x7a3a24) for y in(1.35,3.68)];coinp(m,TR(-1.25,2.55,.16),.55);[box_(m,(w,.15,.02),(.75,y,.17),0,paint=flat3(0x4a2a1a),bev=0) for w,y in((2.1,3.15),(1.7,2.80),(2.2,2.45),(1.3,2.10))];[tb(m,[(-1.95,1.62,.17),(-1.75,1.78,.17)],.03,0xc83a2a,5,1,PT(0xc83a2a))];return m
def hg_tag():         # a price, tied on. Hangs from nought
    m=M_('hg_tag');tb(m,[(0,.0,.02),(.03,-.12,.04),(0,-.22,.04)],.010,0xd8c08a,4,2,CL(0xd8c08a));plate(m,[(-.24,-.40),(.24,-.40),(.24,-.06),(.12,.06),(-.12,.06),(-.24,-.06)],0,.025,TM(0xf0dfae),M=TR(0,-.28,.03)@RZ(.08),bevel=.006);coinp(m,TR(-.02,-.42,.06),.085);[box_(m,(w,.03,.005),(0,-.56-.05*i,.062),0,RZ(.08),paint=flat3(0x4a2a1a),bev=0) for i,w in enumerate((.30,.20))];return m
def hg_rope():        # a claim: stakes, rope, and rags on the rope. Four metres
    m=M_('hg_rope')
    for x in(-2,0,2):tb(m,[(x,-.1,0),(x+.03,1.15,0)],.055,0x8a6238,7,1,TM(0x8a6238));box_(m,(.36,.24,.03),(x+.02,1.0,.06),0xc83a2a,RZ(.06),paint=TM(0xc83a2a));m.box((.22,.035,.006),flat3(0xfff0d0),bevel=0,M=TR(x+.02,1.02,.078)@RZ(.06),ao=0)
    for x in(-2,0):
        for y in(.85,.5):tb(m,[(x,y,0),(x+1,y-.14,.02),(x+2,y,0)],.018,0xd8c08a,5,5,CL(0xd8c08a))
        for i in range(3):p=(x+.5+.5*i,.74+.03*abs(i-1),.02);[quad(m,[V3(p[0]-.09,p[1],p[2]),V3(p[0]+.09,p[1],p[2]),V3(p[0]+.02,p[1]-.32,p[2]+.05)],CL(0xe8a820),up=(0,0,q),ao=0) for q in(1,-1)]
    return m
def hg_lamp():
    m=M_('hg_lamp');post(m,0,0,-.1,3.2,.09,0x6a4628);bar3(m,(-.1,3.05,0),(.85,3.05,0),.05,0x6a4628);tb(m,[(.78,3.05,0),(.78,2.80,0)],.012,IR,4,1,irn());ro(m,[(.05,0),(.24,-.12),(.26,-.16),(.10,-.10)],(.78,2.82,0),IR,10,irn(0x3a5a52));glow(m,ball(m,.11,lambda co,n,t:C(0xfff6c8),M=TR(.78,2.62,0),seg=9,rows=6),254);boards(m,.62,.40,(0,1.75,.12),0xd8c49a,2);coinp(m,TR(0,1.95,.16),.13);return m
# ================================================================ the Overgrowth =============================================
LG=(0x24581e,0x6ab83e);FL=(0xe070b0,0xf4d040,0xf8f4ec,0xf08a4a)
def leafy(m,P,n,s,seed,out=V3(0,0,1),c=LG):      # leaves along a stem
    rn=random.Random(seed)
    for i in range(n):p=P[min(len(P)-1,int(rn.random()*len(P)))];a=rn.random()*TAU;d=V3(math.cos(a),math.sin(a)*.6-.2,0)+out*rn.uniform(.3,.9);k=s*rn.uniform(.75,1.3);lf(m,tuple(p),tuple(d.normalized()),tuple(out),k,k*.42,c[0],mxh(c[1],0xb8e060,rn.random()*.6))
def stem(m,P,r,seed=1,c0=0x3a4a24,c1=0x7a8a44):Q=spline([V3(*p) for p in P],4);m.tube(Q,lambda u:r*(1-.62*u),6,lambda co,n,t:lerp(C(c0),C(c1),sstep(-.5,.9,n.y*.5+n.z*.6))*(1+.12*noise(co,5)),angle=60);return Q
def vinesheet(m,w,h,n,seed,dens=36):
    rn=random.Random(seed)
    for i in range(n):x=-w/2+w*(i+.5)/n+rn.uniform(-.1,.1);t=h*rn.uniform(.72,1.0);P=[(x,-.05,.12),(x+rn.uniform(-.25,.25),t*.33,.13),(x+rn.uniform(-.35,.35),t*.68,.12),(x+rn.uniform(-.5,.5),t,.10)];Q=stem(m,P,.075,i);leafy(m,Q,dens,.30,seed*7+i);[flw(m,tuple(Q[rn.randrange(4,len(Q))]+V3(rn.uniform(-.3,.3),0,.10)),FL[(i+j)%4],2.6,.02,i+j) for j in range(3)]
    for i in range(n-1):x=-w/2+w*(i+1)/n;y=h*rn.uniform(.3,.7);Q=stem(m,[(x-w/n*.6,y,.13),(x,y+.2,.16),(x+w/n*.6,y+rn.uniform(-.2,.5),.13)],.045,i);leafy(m,Q,dens//3,.26,seed*11+i)
def hv_vine():m=M_('hv_vine');vinesheet(m,3.6,3.7,5,3);return m
def hv_vinet():m=M_('hv_vinet');vinesheet(m,1.7,5.2,3,5,40);return m
def hv_arch():        # a root as thick as a cart, grown from one side of a street to the other
    m=M_('hv_arch');B=lambda co,n,t:lerp(C(0x3a2a18),C(0x8a6a40),sstep(-.6,.9,n.y*.7+n.z*.2))*(1+.18*noise(co,3))
    for k,(dx,dz,r,h) in enumerate(((0,0,.42,5.2),(.35,.42,.24,4.7),(-.30,-.36,.22,5.5))):m.tube(spline([V3(-3.9+dx,-.5,dz),V3(-3.3+dx,2.6,dz*1.4),V3(-1.4,h,dz*.4),V3(1.5,h+.15,-dz*.4),V3(3.4-dx,2.5,-dz*1.2),V3(3.9-dx,-.5,-dz)],7),lambda u,r=r:r*(.78+.5*abs(u-.5)*1.6),9,tag(B,3),angle=60)
    for s in(-1,1):
        for a in(-.9,.2,1.2):tb(m,[(s*3.8,.5,0),(s*(3.8+.8*math.cos(a)),.16,.9*math.sin(a)),(s*(3.8+1.5*math.cos(a)),-.12,1.6*math.sin(a))],lambda u:.22*(1-.8*u),0,7,4,tag(B,3))
    rn=random.Random(4)
    for i in range(13):x=-2.6+.43*i;y=5.35-.30*(x/1.6)**2*.42;L=rn.uniform(.6,1.9);P=[V3(x,y-.35,.1),V3(x+.08,y-.35-L*.5,.16),V3(x,y-.35-L,.12)];m.tube(P,.022,4,lambda co,n,t:C(0x4a7a30),angle=60,ao=.2);leafy(m,spline(P,4),9,.24,i,V3(0,0,1));leafy(m,spline(P,4),7,.24,i+40,V3(0,0,-1));flw(m,tuple(P[-1]),FL[i%4],2.6,-.04,i)
    [tuft(m,x,y,z,s,0x24581e,0x78c448,.6,i) for i,(x,y,z,s) in enumerate(((-1.6,5.35,.1,.75),(1.0,5.55,-.1,.85),(-3.3,3.0,.2,.6),(3.4,2.8,-.1,.65)))];return m
def hv_heart():       # what grew from the seed in the middle of the square
    m=M_('hv_heart');B=lambda co,n,t:lerp(C(0x33230f),C(0x8f6c40),sstep(-.6,.9,n.y*.4+n.z*.5+.2))*(1+.20*noise(co,2.2));K=7
    for i in range(K):a=TAU*i/K;m.tube(spline([V3(4.2*math.sin(a),-.25,4.2*math.cos(a)),V3(2.3*math.sin(a+.15),.45,2.3*math.cos(a+.15)),V3(1.15*math.sin(a+.4),1.9,1.15*math.cos(a+.4)),V3(.85*math.sin(a+.9),4.6,.85*math.cos(a+.9)),V3(1.1*math.sin(a+1.3),7.4,1.1*math.cos(a+1.3)),V3(3.2*math.sin(a+1.5),9.4,3.2*math.cos(a+1.5))],5),lambda u:lerp(.16,.50,sstep(0,.32,u))*(1-.66*sstep(.5,1,u)),8,tag(B,3),angle=60)
    glow(m,ball(m,1.34,lambda co,n,t:lerp(C(0xffb0d8),C(0xfff4c0),sstep(-.2,.9,n.y+.3*noise(co,3))),M=TR(0,3.2,0)@Matrix.Diagonal((1,1.42,1,1)),seg=20,rows=13))
    rn=random.Random(6)
    for i in range(K):a=TAU*i/K+1.5;tuft(m,3.0*math.sin(a),9.6+.5*(i%2),3.0*math.cos(a),1.9,0x1e4a1a,0x6ab83e,.72,i*1.7)
    tuft(m,0,10.9,0,2.6,0x245a1e,0x86cc4a,.72,3)
    for i in range(18):a=i*.71;r=rn.uniform(1.8,4.0);x,z=r*math.sin(a),r*math.cos(a);L=rn.uniform(1.4,3.6);P=[V3(x,8.9,z),V3(x*1.02,8.9-L*.5,z*1.02),V3(x,8.9-L,z)];m.tube(P,.026,4,lambda co,n,t:C(0x4a7a30),angle=60,ao=0);flw(m,(x,8.9-L,z),FL[i%4],3.6,-.05,i);flw(m,(x,8.9-L*.6,z),FL[(i+1)%4],2.6,.02,i)
    return m
def hv_bloom():
    m=M_('hv_bloom')
    for i,(x,z,h,s,c) in enumerate(((0,0,1.7,1.0,0xe070b0),(.65,.25,1.15,.75,0xf4d040),(-.55,.35,1.3,.8,0xf8f4ec),(.1,-.6,1.0,.7,0xf08a4a))):
        tb(m,[(x*.4,-.05,z*.4),(x*.8,h*.55,z*.8),(x,h,z)],.05*s,0x4a8a34,6,3,PT(0x4a8a34));M=TR(x,h,z)@RY(i)@RX(.35)
        for k in range(7):a=TAU*k/7;d=M.to_3x3()@V3(math.sin(a),.42,math.cos(a));p=M@V3(0,0,0);[lf(m,tuple(p),tuple(d),tuple(M.to_3x3()@V3(0,1,0)),.62*s,.24*s,c,mxh(c,0xffffff,.55))]
        ball(m,.13*s,PT(0xf0b020),M=M@TR(0,.05,0),seg=9,rows=6);[lf(m,(x*.6,h*q,z*.6),(math.sin(i+q*9),.4,math.cos(i+q*9)),(0,1,0),.55*s,.17*s,*LG) for q in(.15,.3,.5)]
    return m
def hv_pod():
    m=M_('hv_pod');[tb(m,[(1.1*math.sin(a),-.05,1.1*math.cos(a)),(.62*math.sin(a+.2),.22,.62*math.cos(a+.2)),(.40*math.sin(a+.4),.75,.40*math.cos(a+.4)),(.22*math.sin(a+.6),1.5,.22*math.cos(a+.6))],lambda u:.10*(1-.5*u),0x4a5a2a,6,4,PT(0x5a7a34)) for a in [TAU*i/6 for i in range(6)]];glow(m,ball(m,.44,lambda co,n,t:lerp(C(0x9adf5a),C(0xf8ffc0),sstep(-.5,.8,n.y+.4*noise(co,4))),M=TR(0,.86,0)@Matrix.Diagonal((1,1.45,1,1)),seg=14,rows=10));leafy(m,[V3(.9*math.sin(i),.1,.9*math.cos(i)) for i in range(7)],14,.42,3,V3(0,1,0));return m
def hv_seat():        # a chair the wood made, for whoever speaks for it
    m=M_('hv_seat');B=lambda co,n,t:lerp(C(0x33230f),C(0x8f6c40),sstep(-.6,.9,n.y*.5+n.z*.5+.1))*(1+.20*noise(co,4));[m.tube(spline([V3(s*1.2,-.1,.7-.25*i),V3(s*(.86-.05*i),.6,.45-.2*i),V3(s*(.80-.12*i),1.5+.3*i,-.35-.1*i),V3(s*(.35+.25*i),2.7+.35*i,-.5)],5),lambda u:.15*(1-.6*u),7,tag(B,3),angle=60) for s in(-1,1) for i in range(3)];m.loft([[V3(x*k,y,z) for x,z in((-.7,-.4),(.7,-.4),(.75,.5),(-.75,.5))] for y,k in((.25,.8),(.55,1),(.62,.9))],tag(B,3),angle=40,bevel=.05);leafy(m,[V3(.6*math.sin(i*1.3),1.0+.22*i,-.45) for i in range(9)],34,.40,5);leafy(m,[V3(-.5+.12*i,.64,.1) for i in range(9)],16,.30,9,V3(0,1,0));[flw(m,(-.9+.3*i,2.5+.25*math.sin(i*2),-.35),FL[i%4],3.2,.05,i) for i in range(7)];return m
# ================================================================ the Brood ==================================================
EM=(0xff5a14,0xffd070);OB=0x24222a
def shard(m,p,h,r,lean,a,seed=1,hot=1):       # black glass with fire in it
    M=TR(*p)@RY(a)@RX(lean);n=5;P=[(1.0,0),(1.08,.18),(.80,.62),(0,1.0)];rn=random.Random(seed);J=[rn.uniform(.8,1.2) for _ in range(n)];ob=m.loft([[M@V3(r*k*J[i]*math.sin(TAU*i/n),h*y,r*k*J[i]*math.cos(TAU*i/n)) for i in range(n)] for k,y in P[:-1]]+[[M@V3(r*.04*math.sin(TAU*i/n),h,r*.04*math.cos(TAU*i/n)) for i in range(n)]],tag(lambda co,n_,t:lerp(C(0x15131a),C(0x5a4a5c),sstep(.1,1,n_.y*.4+n_.x*.4+n_.z*.4))+C(0xff6a1a)*(.55*hot*max(0,1-(co.y-p[1])/(h*.55))**2),0),angle=20,bevel=.012,segs=1)
def hb_crack():       # ground that has split, with the fire showing. Lies flat
    m=M_('hb_crack');rn=random.Random(8)
    for (x0,z0,a,L,w,sd) in((-2.4,-.2,1.45,4.9,.50,1),(-.4,.1,.45,2.3,.36,2),(.7,-.05,2.6,2.2,.33,3),(1.5,.2,.8,1.4,.25,4),(-1.4,-.1,2.9,1.5,.25,5)):
        r2=random.Random(sd);P=[];x,z=x0,z0;n=8
        for i in range(n+1):P.append((x,z));b=a+r2.uniform(-.55,.55);x+=L/n*math.sin(b);z+=L/n*math.cos(b)
        W=[w*(math.sin(math.pi*(i+.35)/(n+.7))**.7)*r2.uniform(.7,1.25) for i in range(n+1)];side_=V3(math.cos(a),0,-math.sin(a))
        for k,y,cc in((1.9,.018,0x2a2226),(1.0,.034,None)):
            m.loft([[V3(px,y,pz)-side_*W[i]*k,V3(px,y+.004,pz),V3(px,y,pz)+side_*W[i]*k] for i,(px,pz) in enumerate(P)],(lambda co,n,t,cc=cc:C(cc)*(1+.25*noise(co,5))) if cc else (lambda co,n,t:lerp(C(0xff4a0a),C(0xffe08a),.5+.5*noise(co,3))),closed=False,caps=False,ao=0);orient(m.parts[-1][0],V3(0,1,0))
            if not cc:glow(m,m.parts[-1][0])
    for i in range(16):a=rn.random()*TAU;r=rn.uniform(.6,2.6);rocky(m,(r*math.sin(a)*1.15,-.05,r*math.cos(a)*.6),(rn.uniform(.10,.24),rn.uniform(.08,.16),rn.uniform(.10,.2)),0x3a3438,i,6,4)
    return m
def mask(m,M,s,c,eye,horn=2):       # a head of the beast, as a mask
    P=PT(c,.55,1.2);m.loft([[M@V3(x*w*s,(y0+(y1-y0)*v)*s,z*s) for x,v in((-1,.25),(-.85,.75),(-.4,1.0),(.4,1.0),(.85,.75),(1,.25),(.55,0),(-.55,0))] for z,w,y0,y1 in((-.30,.46,-.36,.52),(.05,.50,-.36,.50),(.35,.36,-.26,.26),(.72,.27,-.18,.10),(.86,.16,-.12,.03))],P,angle=35,bevel=.02*s,segs=1)
    for q in(-1,1):glow(m,ro(m,[(0,.03*s),(.085*s,.02*s),(.10*s,0)],tuple(M@V3(q*.33*s,.20*s,.30*s)),0,8,lambda co,n,t:C(eye),M.to_3x3().to_4x4()@RY(q*.75)@RX(math.pi/2)));[tb(m,[tuple(M@V3(q*(.30-.12*i)*s,.45*s,(-.1-.1*i)*s)),tuple(M@V3(q*(.62-.16*i)*s,.80*s,(-.28-.1*i)*s)),tuple(M@V3(q*(.58-.18*i)*s,1.25*s,(-.25)*s))],lambda u:.085*s*(1-u)+.008,0,7,4,PT(0xe8d8b4)) for i in range(horn)];[ro(m,[(.035*s,0),(.02*s,-.07*s),(0,-.12*s)][::-1],tuple(M@V3(q*(.27-.04*i)*s,-.16*s,(.42+.14*i)*s)),0,5,PT(0xf4ecd8),M.to_3x3().to_4x4()) for i in range(3)]
def hb_totem():       # as many heads as it has moods: three of them, looking three ways
    m=M_('hb_totem');tb(m,[(0,-.2,0),(.05,2.6,0),(0,5.2,0)],lambda u:.24-.07*u,0x4a2a20,9,3,TM(0x4a2a20));[mask(m,RY(a)@TR(0,y,.22),1.15,c,e) for a,y,c,e in((0,4.55,0xa82a1c,0xffe060),(2.1,3.45,0x2a4a5a,0x8af0ff),(4.2,2.40,0x5a6a2a,0xd8ff60))];[tb(m,[(.22*math.sin(a),5.0,.22*math.cos(a)),(.9*math.sin(a),5.6,.9*math.cos(a)),(1.0*math.sin(a),6.5,1.0*math.cos(a))],lambda u:.12*(1-u)+.01,0,7,4,PT(0xe8d8b4)) for a in(.8,2.4,3.9,5.5)]
    for i in range(7):a=TAU*i/7;shard(m,(.75*math.sin(a),-.1,.75*math.cos(a)),.7+.4*(i%3),.18,.30,a,i)
    [tb(m,[(.24*math.sin(a),y,.24*math.cos(a)) for a in [TAU*k/9 for k in range(10)]],.045,0xc89a4a,5,1,CL(0xc83a2a)) for y in(1.4,1.55,2.9)];return m
def hb_egg():
    m=M_('hb_egg');rn=random.Random(5);[shard(m,(1.05*math.sin(a),-.08,1.05*math.cos(a)),.55+.35*rn.random(),.16,.55,a,i,1.2) for i,a in enumerate([TAU*k/11 for k in range(11)])];earth(m,1.0,.22,1.0,0x1c1618,0x4a3a38,3)
    for i,(x,z,s,c) in enumerate(((-.32,.10,1.0,0x8a2a1a),(.36,.18,.88,0x3a4a5a),(.05,-.36,.94,0x6a5a2a))):M=TR(x,.46*s+.08,z)@RX(.15*(i-1))@RZ(.2*(1-i));ball(m,.36*s,lambda co,n,t,c=c:lerp(C(c)*.55,C(c)*1.5,sstep(-.6,.9,n.y))*(1.25 if noise(co,9)>.18 else 1),M=M@Matrix.Diagonal((1,1.32,1,1)),seg=14,rows=10);[ball(m,.045*s,PT(mxh(c,0xf0c060,.6)),M=M@TR(.355*s*math.sin(a)*math.cos(b),.47*s*math.sin(b),.355*s*math.cos(a)*math.cos(b)),seg=5,rows=4) for a,b in((.2,.5),(1.4,.1),(2.8,.6),(4.0,.2),(5.2,.7),(.9,-.3))]
    glow(m,m.lathe([(0,.235),(.86,.20)],16,lambda co,n,t:lerp(C(0xffd070),C(0xc8300a),sstep(.1,.85,math.hypot(co.x,co.z))),caps=False,ao=0));return m
def hb_ash():         # ash that has drifted up against a wall: 3.6 wide, the wall behind it at nought
    m=M_('hb_ash');A=lambda co,n,t:lerp(C(0x3e383c),C(0x968e8e),sstep(-.1,.95,n.y))*(1+.10*noise(co,3));N=9;m.loft([[V3(-1.8+3.6*i/N,h*math.sin(math.pi*(i+.25)/(N+.5))**.6*(1+.2*math.sin(i*2.1)),z*(1+.15*math.sin(i*1.7))) for i in range(N+1)] for z,h in((0,1.05),(.25,.98),(.65,.62),(1.05,.26),(1.45,.0))],tag(A,0),closed=False,caps=False,angle=70);orient(m.parts[-1][0],V3(0,1,.4));[rocky(m,(x,-.03,z),(.16,.12,.14),0x3a3438,i,6,4) for i,(x,z) in enumerate(((-1.2,1.1),(.4,1.2),(1.3,.8)))];[glow(m,ball(m,.03,lambda co,n,t:C(0xff7a20),M=TR(x,y,z),seg=5,rows=4)) for x,y,z in((-.7,.45,.75),(.2,.5,.7),(.9,.3,.85),(-.2,.2,1.05))];return m
def hb_scorch():      # where one of the heads breathed on a house: a black star on the wall, still hot at its middle. Three across, middle at nought
    m=M_('hb_scorch');n=26;rn=random.Random(3);R=[1.0+(.62 if i%2 else -.05)*rn.uniform(.5,1.1) for i in range(n)]
    for k,z,c in((1.12,.02,0x3a302e),(.80,.035,0x141012)):
        V=[V3(0,0,z)]+[V3(R[i]*k*math.sin(TAU*i/n),R[i]*k*math.cos(TAU*i/n),z) for i in range(n)];m.mesh(V,[(0,1+i,1+(i+1)%n) for i in range(n)],lambda co,n_,t,c=c:C(c)*(1+.3*noise(co,5)),ao=0);orient(m.parts[-1][0],V3(0,0,1))
    V=[V3(0,0,.05)]+[V3(.34*R[(i*3)%n]*math.sin(TAU*i/14),.34*R[(i*5)%n]*math.cos(TAU*i/14),.05) for i in range(14)];ob=m.mesh(V,[(0,1+i,1+(i+1)%14) for i in range(14)],lambda co,n_,t:lerp(C(0xffd070),C(0xc83408),sstep(.05,.40,math.hypot(co.x,co.y))),ao=0);orient(m.parts[-1][0],V3(0,0,1));glow(m,m.parts[-1][0])
    for a,b in((.5,1.4),(1.9,1.5),(3.4,1.35),(4.9,1.5)):glow(m,m.tube([V3(.25*math.sin(a),.25*math.cos(a),.055),V3(b*.5*math.sin(a+.12),b*.5*math.cos(a+.12),.055),V3(b*math.sin(a),b*math.cos(a),.045)],lambda u:.035*(1-u)+.004,4,lambda co,n,t:C(0xff7a24),angle=60,ao=0) or m.parts[-1][0])
    return m
def hb_brazier():
    m=M_('hb_brazier');[tb(m,[(.62*math.sin(a),0,.62*math.cos(a)),(.34*math.sin(a),.35,.34*math.cos(a)),(.20*math.sin(a),.9,.20*math.cos(a)),(.52*math.sin(a),1.45,.52*math.cos(a)),(.40*math.sin(a),1.85,.40*math.cos(a))],lambda u:.075*(1-.75*max(0,u-.6)*2.5)+.01,OB,7,4,PT(0x3a343c)) for a in(0,1.57,3.14,4.71)];ro(m,[(.10,.95),(.36,1.10),(.46,1.34),(.40,1.34),(.0,1.20)],(0,0,0),OB,12,irn(0x3a343c));flame(m,(0,1.25,0),1.5,4,3);return m
def hb_gate():        # two horns, set up where the road comes in
    m=M_('hb_gate');H=lambda co,n,t:lerp(C(0x4a3a34),C(0xf0e2c2),sstep(1.0,6.2,co.y))*lerp(.66,1.1,sstep(-.6,.9,n.y*.4+n.z*.5+.1))*(1+.08*noise(V3(co.x*2,co.y*9,co.z*2),2))
    for s in(-1,1):m.tube(spline([V3(s*3.7,-.5,0),V3(s*4.1,2.2,0),V3(s*3.4,4.7,.1),V3(s*1.5,6.3,.2),V3(s*.15,6.9,.2)],7),lambda u:.52*(1-u)**.75+.04,11,tag(H,8),angle=60);[shard(m,(s*3.7+.85*math.sin(a),-.1,.85*math.cos(a)),.8+.5*(i%2),.2,.35,a,i) for i,a in enumerate((.2,1.3,2.5,3.7,4.9))];tb(m,[(s*3.55,4.3,.1),(s*3.52,3.7,.1),(s*3.5,3.0,.12)],.018,0xc8a060,5,1,CL(0xc8a060));mask(m,TR(s*3.5,2.6,.42)@RY(-s*.25),.62,(0xa82a1c,0x2a4a5a)[s>0],0xffe060,1)
    tb(m,[(-1.6,6.2,.2),(0,5.5,.25),(1.6,6.2,.2)],.03,0xc8a060,5,6,CL(0xc8a060));[quad(m,[V3(x-.18,y,.25),V3(x+.18,y,.25),V3(x,y-.62,.28)],CL((0xa82a1c,0xe89a20,0x2a2430)[i%3]),up=(0,0,q),ao=0) for i,(x,y) in enumerate([(-1.2+.4*k,5.5+.42*(abs(k-3)/3)**1.6) for k in range(7)]) for q in(1,-1)];return m
def hb_banner():      # scales, on a house front. Its top edge is at nought
    m=M_('hb_banner');tb(m,[(-.85,0,.10),(.85,0,.10)],.05,0x4a2a20,7,1,TM(0x4a2a20));[ball(m,.09,GOLDP(),M=TR(s*.88,0,.10),seg=8,rows=6) for s in(-1,1)]
    for r in range(11):
        for i in range(6 if r%2 else 5):
            x=(-.60 if r%2 else -.48)+.24*i;y=-.10-.225*r
            if r==10 and abs(x)>.3:continue
            if r==9 and abs(x)>.5:continue
            c=((0xa82a1c,0x7a1c18),(0x2a2430,0x3a3040))[int(abs(x)<.26 and 2<r<8)][(i+r)%2];V=[V3(x-.125,y,.10),V3(x+.125,y,.10),V3(x+.115,y-.17,.135),V3(x,y-.29,.15),V3(x-.115,y-.17,.135)];m.mesh(V,[(0,4,3,2,1)],lambda co,n,t,c=c,y=y:C(c)*lerp(.7,1.25,sstep(0,.28,y-co.y)),ao=.2);orient(m.parts[-1][0],V3(0,0,1))
    glow(m,m.lathe([(0,0),(.16,0)],4,lambda co,n,t:lerp(C(0xffe080),C(0xff7a14),sstep(0,.16,math.hypot(co.x,co.y+1.2))),M=TR(0,-1.2,.17)@Matrix.Diagonal((.7,1.5,1,1))@RX(math.pi/2),caps=False,ao=0));orient(m.parts[-1][0],V3(0,0,1));return m
def hb_seat():        # the skull of an older brother
    m=M_('hb_seat');B=tag(lambda co,n,t:lerp(C(0x6a5a4c),C(0xe8dabc),sstep(-.6,.9,n.y*.6+n.z*.4+.1))*(1+.10*noise(co,4)),8);box_(m,(2.4,.30,1.8),(0,.15,0),OB,paint=RK(OB),bev=.05);m.loft([[V3(x*w,y0+(y1-y0)*v,z) for x,v in((-1,.0),(-1,.6),(-.5,1),(.5,1),(1,.6),(1,0))] for z,w,y0,y1 in((.75,.52,.3,.58),(.2,.74,.3,.72),(-.35,.86,.3,.80))],B,angle=40);m.loft([[V3(x*w,y,z) for x in(-1,-.6,0,.6,1)] for y,w,z in((.7,.86,-.35),(1.4,.95,-.55),(2.1,.80,-.70),(2.5,.45,-.72))],B,closed=False,caps=False,angle=50);orient(m.parts[-1][0],V3(0,0,1));m.loft([[V3(x*w,y,z-.12) for x in(-1,-.6,0,.6,1)] for y,w,z in((.7,.86,-.35),(1.4,.95,-.55),(2.1,.80,-.70),(2.5,.45,-.72))],B,closed=False,caps=False,angle=50);orient(m.parts[-1][0],V3(0,0,-1))
    for s in(-1,1):[tb(m,[(s*(.6-.2*i),2.2+.2*i,-.7),(s*(1.3-.3*i),2.9+.35*i,-.8),(s*(1.2-.3*i),3.8+.5*i,-.6)],lambda u:.15*(1-u)+.012,0,8,5,PT(0x5a4a40)) for i in range(2)];ball(m,.21,lambda co,n,t:C(0x18100e),M=TR(s*.40,1.72,-.56)@Matrix.Diagonal((1,.8,.5,1)),seg=10,rows=7);glow(m,ball(m,.065,lambda co,n,t:C(0xff9a30),M=TR(s*.40,1.70,-.455),seg=8,rows=6));tb(m,[(s*.86,.8,-.35),(s*1.02,1.05,.15),(s*.86,.95,.72)],.10,0,8,4,B)
    return m
