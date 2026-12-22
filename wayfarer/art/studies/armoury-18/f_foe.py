# The bodies of the dead and of the makers' machines (Build 16.37). Each function is one joint of one body, drawn about that joint:
# x is the body's left, y up, z ahead. Zone 0 takes the body's colour, 1 a second one, 2 the trim, 3 the light in the eyes.
from w_jewel import *
Z=lambda a=.70,b=1.16,nz=.05,f=28:lambda co,n,t:lerp(a,b,.5+.5*n.y)*(1+nz*noise(co,f))*(1+.06*n.z)
DK=hexc(0x15131c);INK=hexc(0x2a2430)
def T_(m,P,r,seg=8,k=5,**kw):
    P=spline([V3(*p) for p in P],k) if len(P)>2 else [V3(*p) for p in P];kw.setdefault('angle',60);kw.setdefault('zone',0);m.tube(P,r,seg,kw.pop('paint',Z()),**kw)
def B_(m,p,r,sq=(1,1,1),**kw):kw.setdefault('zone',0);kw.setdefault('seg',12);kw.setdefault('rows',8);ball(m,1,kw.pop('paint',Z()),M=TR(*p)@(kw.pop('R',None) or Matrix())@Matrix.Diagonal((r*sq[0],r*sq[1],r*sq[2],1)),**kw)
def fin(m,**k):return m.finish(reach=.05,strength=.62,floor=False,**k)
def both(f):[f(s) for s in(1,-1)]
def bonepr(r,a=1.75,b=1.75,w=.16):return lambda u:r*(1+(a-1)*(1-sstep(0,w,u))+(b-1)*sstep(1-w,1,u))
# ------------------------------------------------------------------ the skeleton
def skull(m,crack=1):
    C0=V3(0,.238,-.014)
    def df(v,a):
        x,y,z=v.x/.186,v.y/.178,v.z/.196;k=1-.10*max(0,-y)**1.3*(1 if z>-.2 else .4);t=1-.07*math.exp(-((y+.10)**2*9+(z-.35)**2*7))
        return V3(v.x*k*t,v.y*(1+.03*math.exp(-((z-.7)**2*6))),v.z*(1-.05*max(0,-y))*(1+.012*noise(v,14)))
    m.lathe([(.186*math.sin(math.pi*i/13),-.178*math.cos(math.pi*i/13)) for i in range(14)],22,Z(.72,1.16,.05,16),zone=0,M=Matrix.Translation(C0)@Matrix.Diagonal((1,1,.196/.186,1)),deform=df,angle=70)
    def face(s):
        B_(m,(s*.073,.196,.142),.060,(1.0,1.02,.62),paint=DK,zone=None,ao=0,R=RY(s*.36));T_(m,[(s*(.073+.060*math.cos(q)),.198+.058*math.sin(q),.158-.030*math.cos(q)*(1 if math.cos(q)>0 else -.1)) for q in[TAU*j/14 for j in range(15)]],.0125,7,k=2)
        T_(m,[(s*.022,.262,.176),(s*.075,.272,.166),(s*.128,.246,.122)],lambda u:.0165*(1-.45*u))
        T_(m,[(s*.170,.196,.040),(s*.160,.158,.095),(s*.112,.132,.142),(s*.062,.130,.160)],lambda u:.0175*(1-.25*u))
        gem_(m,[(s*.007,.176),(s*.027,.138),(s*.006,.146)],.184)
        B_(m,(s*.176,.214,-.010),.026,(.35,.9,1),paint=lambda co,n,t:.62)
    both(face);m.loft([[V3(w*math.sin(a),y,z0+d*math.cos(a)) for a in[lerp(-1.55,1.55,j/12) for j in range(13)]]+[V3(0,y,z0-.03)] for y,w,d,z0 in((.170,.070,.075,.085),(.140,.082,.084,.080),(.108,.078,.082,.080),(.098,.070,.072,.080))],Z(.74,1.1),zone=0,angle=55)
    for i in range(8):a=lerp(-1.02,1.02,i/7);m.box((.0175,.028-.004*abs(i-3.5)/3.5,.012),lambda co,n,t:1.16+.06*n.y,.0035,segs=1,M=TR(.073*math.sin(a),.090,.080+.080*math.cos(a))@RY(a),zone=0)
    B_(m,(0,.082,.082),.058,(1.05,.62,1.0),paint=DK,zone=None,ao=0)
    if crack:
        for P in([(.045,.402,.070),(.060,.372,.110),(.040,.346,.142),(.064,.322,.150)],[(.060,.372,.110),(.092,.360,.098)],[(-.10,.392,-.02),(-.122,.362,.012),(-.112,.338,.040)]):T_(m,P,lambda u:.0042*(1.1-u),4,k=2,paint=INK,zone=None,ao=0)
def gem_(m,P,z,k=1):gem2(m,P,.004,2,k=(.12,.12),M=TR(0,0,z))if 0 else m.mesh([V3(x,y,z+.003) for x,y in P],[tuple(range(len(P))),tuple(range(len(P)))[::-1]],DK,angle=180,ao=0)
def sk_head():m=Model('sk_head');skull(m);T_(m,[(0,.07,-.03),(0,-.01,-.012)],.026,8,k=1);return fin(m)
def sk_jaw():       # hung from its own joint in front of the ears, so that it can drop
    m=Model('sk_jaw');P=[(.128,.0,.0),(.124,-.052,.012),(.106,-.104,.062),(.062,-.128,.128),(0,-.134,.150),(-.062,-.128,.128),(-.106,-.104,.062),(-.124,-.052,.012),(-.128,.0,.0)];T_(m,P,lambda u:.0195*(1-.18*math.sin(math.pi*u)),9,squash=1.0);B_(m,(0,-.136,.146),.028,(1.2,.8,.8))
    for i in range(8):a=lerp(-.95,.95,i/7);m.box((.0165,.026,.0115),lambda co,n,t:1.14+.06*n.y,.0035,segs=1,M=TR(.074*math.sin(a),-.098,.060+.082*math.cos(a))@RY(a),zone=0)
    return fin(m)
def two_eyes(name,x,y,z,r,sq=(1,1,.6)):m=Model(name);[B_(m,(s*x,y,z),r,sq,paint=lambda co,n,t:1.0+.5*max(0,n.z),zone=3,seg=10,rows=7,ao=0) for s in(1,-1)];return fin(m)
def sk_eyes():return two_eyes('sk_eyes',.072,.194,.168,.0215)
def sk_spine():
    m=Model('sk_spine')
    for i in range(11):y=-.075+.049*i;z=-.022-.020*math.sin(i/10*math.pi);m.lathe([(0,-.018),(.023,-.018),(.019,0),(.023,.018),(0,.018)],9,Z(),zone=0,M=TR(0,y,z),angle=50);T_(m,[(0,y,z-.012),(0,y-.014,z-.050)],lambda u:.0085*(1-.5*u),5,k=1)
    for i in range(6):
        y=.325-.046*i;w=(.098,.128,.142,.146,.136,.112)[i];d=(.082,.100,.110,.112,.098,.066)[i];e=(1.42,1.40,1.36,1.28,1.02,.70)[i]
        for s in(1,-1):T_(m,[(s*w*math.sin(q),y+.026-.050*q/3+.004*math.sin(q*3),-.030-d*.62*math.cos(q) if q<math.pi/2 else -.030-d*1.08*math.cos(q)) for q in[lerp(.10,math.pi*.5+e*.86,j/9) for j in range(10)]],lambda u:.0125*(1-.28*u),6,k=1)
    m.loft([[V3(x*w,y,z+(.010 if k else -.004)) for x,k in((-1,0),(-.8,1),(.8,1),(1,0))] for y,w,z in((.350,.030,.080),(.320,.026,.090),(.240,.021,.101),(.170,.019,.098),(.140,.008,.090))],Z(.8,1.15),zone=0,angle=40)
    def side(s):
        T_(m,[(s*.022,.348,.082),(s*.100,.372,.064),(s*.170,.372,.020),(s*.212,.374,-.008)],lambda u:.0145*(1+.25*abs(2*u-1)));B_(m,(s*.206,.366,-.004),.036)
        m.loft([[V3(s*x,y,z-t) for x,y,z in((.066,.330,-.092),(.170,.352,-.076),(.196,.330,-.066),(.118,.190,-.104),(.088,.200,-.108))] for t in(0,.012)],Z(.7,1.05),zone=0,angle=40);T_(m,[(s*.074,.306,-.106),(s*.150,.330,-.100),(s*.204,.364,-.050)],.0095,6)
    both(side);return fin(m)
def sk_pelvis():
    m=Model('sk_pelvis')
    def wing(s):
        R=[]
        for u in[j/7 for j in range(8)]:
            a=lerp(-2.2,1.05,u);w=.052*math.sin(math.pi*min(1,.16+u*.84))**.6+.010;R.append([V3(s*(.052+.066*max(0,math.cos(a*.5))),.030+.052*math.cos(a*.62)+w*.55,.070*math.sin(a)*1.0+.008),V3(s*(.072+.070*max(0,math.cos(a*.5))),.030+.052*math.cos(a*.62)+w,.080*math.sin(a)+.008),V3(s*(.062+.070*max(0,math.cos(a*.5))),.030+.052*math.cos(a*.62),.076*math.sin(a)+.008),V3(s*(.046+.060*max(0,math.cos(a*.5))),.026+.044*math.cos(a*.62)-w*.3,.064*math.sin(a)+.008)])
        m.loft(R,Z(.72,1.14),zone=0,angle=55);B_(m,(s*.092,.002,.004),.036);T_(m,[(s*.082,-.008,.030),(s*.044,-.040,.052),(0,-.030,.060)],.015,7)
    both(wing);m.loft([[V3(x*w,y,z+q*.016) for x,q in((-1,0),(0,1.2),(1,0),(0,-1))] for y,w,z in((.080,.040,-.040),(.040,.044,-.052),(-.005,.030,-.060),(-.045,.010,-.050))],Z(.72,1.05),zone=0,angle=40);return fin(m)
def limb(name,L,r,a=1.7,b=1.7,kn=.0):
    m=Model(name);T_(m,[(0,.004,0),(0,-L*.32,.004),(0,-L*.68,.004),(0,-L+.006,0)],bonepr(r,a,b,.17),9);return m
def sk_arm():m=limb('sk_arm',.25,.0165,1.5,1.7);B_(m,(-.004,.002,0),.030);B_(m,(.016,-.240,0),.017);B_(m,(-.016,-.240,0),.017);return fin(m)
def sk_fore():
    m=Model('sk_fore');T_(m,[(.013,-.004,-.006),(.018,-.11,.002),(.012,-.225,.004)],bonepr(.0110,1.7,1.8),8);T_(m,[(-.013,.010,-.012),(-.016,-.11,-.006),(-.012,-.222,-.002)],bonepr(.0100,2.1,1.6),8);B_(m,(-.010,.012,-.018),.018);return fin(m)
def hand(m,claw=0,paint=None,zone=0,r=.0098,nail=None):
    p=paint or Z()
    for x,z in((-.020,.004),(0,.010),(.020,.004),(-.010,-.010),(.011,-.010)):B_(m,(x,-.016,z),.0135,paint=p,zone=zone,seg=6,rows=4)
    for i,x in enumerate((-.031,-.0105,.0105,.031)):
        L=(.044,.050,.049,.040)[i];P=[(x*.72,-.020,.004),(x,-.052,.012),(x*1.08,-.052-L*.62,.030),(x*1.04,-.052-L*.62+.004,.030+L*.62),(x*.98,-.052-L*.18,.030+L*.92)]
        T_(m,P,lambda u:r*(1-.38*u),6,k=2,paint=p,zone=zone);[B_(m,P[j],r*1.22*(1-.12*j),paint=p,zone=zone,seg=6,rows=4) for j in(1,2)]
        if nail:T_(m,[P[4],(P[4][0],P[4][1]+.018,P[4][2]+.012+claw*.014)],lambda u:.0052*(1-u)+.0006,5,k=1,paint=nail,zone=None)
    P=[(.024,-.018,.004),(.046,-.036,.022),(.044,-.054,.048),(.030,-.056,.066)];T_(m,P,lambda u:r*1.08*(1-.34*u),6,k=3,paint=p,zone=zone);B_(m,P[1],r*1.3,paint=p,zone=zone,seg=6,rows=4)
def sk_hand():m=Model('sk_hand');hand(m);return fin(m)
def sk_leg():m=limb('sk_leg',.30,.0205,1.35,1.75);T_(m,[(-.012,.004,.002),(.018,-.026,.0)],.022,8,k=1);B_(m,(-.012,.004,.002),.029);both(lambda s:B_(m,(s*.018,-.290,-.002),.0225));return fin(m)
def sk_shin():m=Model('sk_shin');T_(m,[(-.004,-.006,.002),(-.004,-.12,.008),(-.002,-.262,0)],bonepr(.0175,1.75,1.5),9);T_(m,[(.024,-.022,-.010),(.027,-.13,-.010),(.022,-.258,-.004)],bonepr(.0090,1.6,1.8),7);B_(m,(0,.004,.030),.0215,(1,1.1,.62));return fin(m)
def sk_foot():
    m=Model('sk_foot');B_(m,(0,-.046,-.030),.027,(.9,.85,1.25));B_(m,(0,-.018,.008),.028,(1,.8,1.1));B_(m,(.002,-.034,.034),.030,(1.15,.7,1))
    for i in range(5):
        x=-.032+.0162*i;L=(.070,.082,.086,.080,.070)[i];T_(m,[(x*.55,-.036,.030),(x*.92,-.044,.030+L*.55),(x*1.08,-.056,.030+L),(x*1.12,-.060,.030+L*1.32)],lambda u,i=i:(.0108 if i==0 else .0090)*(1-.30*u),6,k=2);B_(m,(x*1.08,-.056,.030+L),.0108,seg=7,rows=5)
    return fin(m)
# things some of them still have on them: a strip of the old colours, an arrow nobody pulled out, a rope belt
def rag(m,x0,x1,y0,L,z0,out,seed,paint,zone,n=5,rows=6,torn=.35):
    rnd=random.Random(seed);xs=[lerp(x0,x1,i/n) for i in range(n+1)];Ls=[L*(1-torn*rnd.random()) for _ in xs]
    V=[V3(x*(1+.12*j/rows),y0-Ls[i]*j/rows,z0+out*(j/rows)+.010*math.sin(i*1.9+j*.8)*(j/rows)) for j in range(rows+1) for i,x in enumerate(xs)];W=n+1;F=[(j*W+i,(j+1)*W+i,(j+1)*W+i+1,j*W+i+1) for j in range(rows) for i in range(n)];nv=len(V);nn=V3(0,0,1 if z0>=0 else -1)
    m.mesh(V+[v-nn*.006 for v in V],F+[tuple(nv+i for i in f[::-1]) for f in F]+[(rows*W+i+1,rows*W+i,nv+rows*W+i,nv+rows*W+i+1) for i in range(n)],paint,zone=zone,angle=60)
def sk_x_cloth():
    m=Model('sk_x_cloth');C1=lambda co,n,t:lerp(.55,1.12,sstep(-.36,.06,co.y))*(1+.12*noise(co,34));rag(m,-.066,.066,.040,.34,.098,.034,3,C1,1);rag(m,-.058,.058,.040,.30,-.094,-.030,8,C1,1)
    T_(m,[(.132*math.sin(q),.040+.010*math.cos(q*2),.104*math.cos(q)) for q in[TAU*j/22 for j in range(23)]],.0150,7,k=1,paint=lambda co,n,t:lerp(C(0x5a4026),C(0xb08a54),.5+.3*n.y+.25*math.sin(math.atan2(co.x,co.z)*30)),zone=None);B_(m,(.030,.038,.112),.024,paint=hexc(0x8a683c),zone=None);rag(m,.018,.046,.030,.11,.118,.010,5,hexc(0x9a7848),None,n=2,rows=3);return fin(m)
def sk_x_arrow():
    m=Model('sk_x_arrow');a,b=V3(.052,.232,-.03),V3(.150,.318,.235);T_(m,[a,b],.0068,6,k=1,paint=hexc(0x8a6038),zone=None);d=(b-a).normalized();M=Matrix.Translation(b)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4()
    for i in range(3):m.loft([[M@RY(TAU*i/3)@V3(x,y,z) for x,y in((.004,-.070),(.026,-.052),(.026,-.008),(.004,.002))] for z in(-.0016,.0016)],hexc(0xb83a34 if i else 0xe8dcc0),angle=30)
    return fin(m)
# ------------------------------------------------------------------ the risen: whoever they were, some while afterwards
SKIN=lambda a=.66,b=1.10,k=.10:lambda co,n,t:lerp(a,b,.5+.5*n.y)*(1+k*noise(co,18)-.10*max(0,noise(co,44)))
def rs_head():
    m=Model('rs_head');C0=V3(0,.212,-.004)
    def df(v,a):
        x,y,z=v.x/.196,v.y/.204,v.z/.196;s=1-.16*max(0,-y)**1.2-.10*math.exp(-((y+.36)**2*16+(z-.55)**2*5))*abs(x)
        return V3(v.x*s*(1-.05*math.exp(-((y-.25)**2*12+(z-.4)**2*6))),v.y*(1+.02*noise(v,12)),v.z*(1-.09*math.exp(-((y+.06)**2*22))*(1 if z>.3 else 0))*(1+.015*noise(v,15)))
    def pt(co,n,t):
        p=co-C0;e=min(math.hypot((abs(p.x)-.074)/.062,(p.y-.008)/.058),2) if p.z>.06 else 2;k=lerp(.66,1.10,.5+.5*n.y)*(1+.10*noise(co,18))*lerp(.42,1,sstep(.55,1.45,e));k*=lerp(.70,1,sstep(.0,.05,abs(noise(co*1.0,9)+.12)));return k*(.80 if p.y<-.10 and p.z>.08 and abs(abs(p.x)-.085)<.030 else 1)
    m.lathe([(.196*math.sin(math.pi*i/15),-.204*math.cos(math.pi*i/15)) for i in range(16)],26,pt,zone=0,M=Matrix.Translation(C0),deform=df,angle=75)
    def side(s):
        T_(m,[(s*.018,.262,.183),(s*.074,.268,.176),(s*.130,.238,.138)],lambda u:.0165*(1-.35*u),8,paint=SKIN(.62,1.05));B_(m,(s*.074,.214,.150),.036,(1.0,.92,.75),paint=lambda co,n,t:C(0xe8e4c8)*(.86+.16*n.y),zone=None,ao=.4)
        T_(m,[(s*(.074+.040*math.cos(q)),.216+.030*math.sin(q),.180-.018*abs(math.cos(q))) for q in[math.pi+math.pi*j/8 for j in range(9)]],.0090,6,k=2,paint=lambda co,n,t:.50)
        T_(m,[(s*.160,.185,.075),(s*.128,.158,.128),(s*.086,.148,.160)],lambda u:.0150*(1-.4*u),7,paint=SKIN(.72,1.12))
        # an ear, or what is left of it
        m.loft([[V3(s*(.186+dx),.215+.036*math.sin(q)*(1 if not(s<0 and math.sin(q)>.4) else .35),-.006+.026*math.cos(q)) for q in[TAU*j/10 for j in range(10)]] for dx in(-.006,.016)],SKIN(.6,1.0),zone=0,angle=50)
    both(side);m.loft([[V3(x*w,y,.176+d-abs(x)*.022) for x in(-1,-.5,0,.5,1)] for y,w,d in((.236,.010,.004),(.200,.014,.016),(.176,.026,.022),(.164,.022,.008))],SKIN(.7,1.08),zone=0,caps=False,closed=False,angle=60);both(lambda s:B_(m,(s*.010,.166,.196),.0072,(1,.8,.6),paint=DK,zone=None,ao=0,seg=7,rows=5))
    # the mouth hangs open; one cheek is gone and the back teeth show through
    m.loft([[V3(x*w,y+.010*abs(x)**2,z-.046*abs(x)**2) for x in[lerp(-1,1,j/8) for j in range(9)]] for y,w,z in((.136,.060,.177),(.126,.066,.179),(.096,.058,.172),(.088,.048,.168))],DK,caps=False,closed=False,ao=0)
    for i,x in enumerate((-.042,-.026,-.009,.010,.028,.043)):m.box((.0135,(.020,.026,.019,.024,.014,.020)[i],.009),lambda co,n,t:C(0xd8c890)*(.82+.25*n.y),.003,segs=1,M=TR(x,.128-(.003 if i%2 else 0),.177-.9*x*x*10*.6)@RZ(.1*(i-2.5)),zone=None)
    for i,x in enumerate((-.034,-.014,.018,.036)):m.box((.0130,.018,.009),lambda co,n,t:C(0xc8b880)*(.82+.25*n.y),.003,segs=1,M=TR(x,.098,.171-.9*x*x*8)@RZ(-.12*(i-1.5)),zone=None)
    B_(m,(.112,.118,.112),.030,(.55,1.0,1.0),paint=hexc(0x5a1e22),zone=None,R=RY(.75),ao=0);[m.box((.012,.017,.012),lambda co,n,t:C(0xd8c890)*(.8+.25*n.y),.003,segs=1,M=TR(.122-.011*i,.130-.024*j,.108+.016*i)@RY(.75),zone=None) for i in range(3) for j in range(2)]
    T_(m,[(.060,.150,.158),(.078,.172,.162),(.060,.186,.170)],.0032,4,k=2,paint=hexc(0x4a2a2c),zone=None,ao=0)
    for P in([(-.07,.322,.150),(-.086,.350,.118),(-.066,.376,.090)],):T_(m,P,.0050,5,k=3,paint=hexc(0x6a2a2e),zone=None,ao=0);[T_(m,[(P[0][0]+.004*i-.018,lerp(.322,.372,i/3)+.004,lerp(.158,.100,i/3)),(P[0][0]+.004*i+.012,lerp(.322,.372,i/3),lerp(.158,.100,i/3))],.0026,4,k=1,paint=hexc(0x2a2024),zone=None,ao=0) for i in range(4)]
    T_(m,[(0,.03,-.01),(0,-.02,-.004)],.050,10,k=1,paint=SKIN(.5,.9));return fin(m)
def rs_hair():
    m=Model('rs_hair');rnd=random.Random(4);H=lambda co,n,t:lerp(.60,1.12,.5+.5*n.y)*(1+.14*noise(co,50))
    for i in range(17):
        a=rnd.uniform(1.1,5.18);v=rnd.uniform(.30,.92);r=.200;c=V3(r*math.sin(a)*math.sin(v*1.5),.212+.206*math.cos(v*1.5),-.004+r*math.cos(a)*math.sin(v*1.5));o=V3(math.sin(a),0,math.cos(a));L=rnd.uniform(.08,.19);T_(m,[c-o*.012+V3(0,.006,0),c+o*.020+V3(0,-.02*L*10*.1,0),c+o*.024+V3(rnd.uniform(-.02,.02),-L*.55,0),c+o*.006+V3(rnd.uniform(-.03,.03),-L,0)],lambda u:.017*(1-u)**.6+.002,6,k=3,squash=.55,paint=H,zone=1)
    return fin(m)
def rs_eyes():return two_eyes('rs_eyes',.074,.210,.176,.0085,(1,1,.5))
def rs_spine():
    m=Model('rs_spine');W=[(-.03,.125,.092),(.05,.118,.082),(.13,.132,.094),(.24,.158,.108),(.33,.160,.100),(.385,.098,.066),(.44,.052,.048),(.47,.048,.046)]
    def pt(co,n,t):r=.90+.18*math.sin(co.y*130)*sstep(.10,.18,co.y)*(1-sstep(.32,.36,co.y))*(1 if abs(n.y)<.7 else 0);return r*lerp(.66,1.06,.5+.5*n.y)*(1+.10*noise(co,18))
    m.loft([[V3(w*math.sin(q),y+.010*math.cos(q)*(1 if y>.3 else 0),d*math.cos(q)-(.012 if y<.1 else 0)) for q in[TAU*j/20 for j in range(20)]] for y,w,d in W],pt,zone=0,angle=60);both(lambda s:B_(m,(s*.188,.362,0),.050,(1,.95,.95),paint=SKIN()));return fin(m)
def rs_pelvis():m=Model('rs_pelvis');m.loft([[V3(w*math.sin(q),y,d*math.cos(q)) for q in[TAU*j/18 for j in range(18)]] for y,w,d in((-.08,.06,.05),(-.04,.128,.090),(.03,.142,.100),(.10,.126,.092))],SKIN(.6,1.0),zone=0,angle=60);return fin(m)
def flesh(name,L,r0,r1,bulge=.12,at=.3,**k):m=Model(name);T_(m,[(0,.006,0),(0,-L*.34,.004),(0,-L*.68,.003),(0,-L-.004,0)],lambda u:lerp(r0,r1,u)*(1+bulge*math.exp(-((u-at)/.18)**2)),11,paint=SKIN());B_(m,(0,0,0),r0*1.05,paint=SKIN());return m
def rs_arm():return fin(flesh('rs_arm',.25,.046,.036))
def rs_fore():m=flesh('rs_fore',.23,.038,.028,.20,.25);T_(m,[(.020,-.085,.020),(.024,-.13,.022),(.018,-.190,.014)],bonepr(.0105,1.2,1.2),7,paint=lambda co,n,t:C(0xe6dcc0)*(.8+.25*n.y),zone=None);B_(m,(.014,-.135,.014),.030,(.8,2.0,.55),paint=hexc(0x6a2a2e),zone=None);return fin(m)
def rs_hand():m=Model('rs_hand');hand(m,1,SKIN(.62,1.04),0,.0125,hexc(0x4a4030));B_(m,(0,-.022,.0),.040,(.95,.80,.52),paint=SKIN(.62,1.04));return fin(m)
def rs_leg():return fin(flesh('rs_leg',.30,.062,.044,.10,.3))
def rs_shin():return fin(flesh('rs_shin',.27,.046,.030,.22,.28))
def rs_foot():
    m=Model('rs_foot');m.loft([[V3(w*math.sin(q),y0+h*max(-.55,math.cos(q)),z) for q in[TAU*j/12 for j in range(12)]] for z,w,h,y0 in((-.052,.020,.022,-.040),(-.030,.034,.040,-.038),(.010,.038,.046,-.034),(.060,.044,.030,-.044),(.092,.042,.022,-.050),(.104,.030,.014,-.054))],SKIN(.6,1.0),zone=0,angle=60);[B_(m,(-.032+.016*i,-.056,.112-.004*abs(i-1.2)),.0115,(1,.8,1.3),paint=SKIN(.62,1.04),seg=8,rows=5) for i in range(5)];return fin(m)
# ------------------------------------------------------------------ and what the lake or the sea adds to them
def weed(m,P,w,seed,a=0x2f5a34,b=0x7aa84a,k=5):
    P=spline([V3(*p) for p in P],k);n=len(P);R=[]
    for i,p in enumerate(P):u=i/(n-1);W=w*(math.sin(math.pi*min(1,.12+.88*(1-u)))**.6)*(1+.30*math.sin(u*17+seed));s=V3(1,0,0) if abs((P[min(n-1,i+1)]-P[max(0,i-1)]).x)<.03 else V3(0,0,1);c=(P[min(n-1,i+1)]-P[max(0,i-1)]).cross(V3(p.x,0,p.z) if p.x*p.x+p.z*p.z>1e-5 else V3(0,0,1)).normalized();R.append([p-c*W,p+V3(p.x,0,p.z).normalized()*.004,p+c*W,p-V3(p.x,0,p.z).normalized()*.004])
    m.loft(R,lambda co,nn,t:lerp(C(a),C(b),.5+.4*nn.y+.2*math.sin(co.y*70)),angle=60)
def barn(m,p,n,r=.016,G=None):
    p=V3(*p);n=V3(*n).normalized();M=Matrix.Translation(p)@V3(0,1,0).rotation_difference(n).to_matrix().to_4x4();m.lathe([(r,-.004),(r*.86,r*.55),(r*.50,r*.90),(r*.40,r*.72),(0,r*.55)],8,lambda co,nn,t:lerp(C(0x9a9484),C(0xf0ead8),.5+.5*nn.y) if t<3 else C(0x3a3a44),M=M,angle=30)
def dr_head():
    m=Model('dr_head')
    for i,P in enumerate(([(.05,.415,.05),(.10,.385,.11),(.135,.30,.13),(.150,.19,.12),(.146,.09,.10)],[(-.02,.420,-.02),(-.12,.385,.03),(-.185,.28,.04),(-.198,.16,.03),(-.186,.05,.02),(-.19,-.04,.02)],[(.04,.42,-.05),(.14,.36,-.08),(.198,.24,-.06),(.205,.10,-.05),(.20,-.02,-.05)],[(-.03,.42,-.06),(-.06,.36,-.15),(-.07,.22,-.205),(-.07,.08,-.20),(-.065,-.06,-.19)],[(.03,.42,-.06),(.07,.35,-.16),(.08,.20,-.205),(.075,.05,-.20)],[(-.04,.415,.06),(-.075,.382,.13),(-.060,.335,.170),(-.066,.292,.188)])):weed(m,P,.021,i)
    for p,n in(((.115,.300,.140),(.5,.4,.7)),((.138,.278,.120),(.7,.2,.6)),((.112,.268,.152),(.5,.1,.8)),((-.150,.110,.105),(-.8,-.3,.5)),((-.132,.090,.128),(-.6,-.4,.6)),((-.165,.135,.080),(-.9,-.2,.4))):barn(m,p,n)
    return fin(m)
def dr_spine():
    m=Model('dr_spine')
    for i,P in enumerate(([(.215,.415,.02),(.20,.40,.09),(.13,.30,.135),(.07,.16,.145),(.03,.04,.135),(.0,-.08,.135)],[(-.21,.415,.0),(-.23,.38,-.06),(-.17,.26,-.13),(-.10,.12,-.14),(-.06,-.04,-.13)],[(.21,.415,-.02),(.22,.38,-.07),(.14,.24,-.13),(.06,.08,-.13)])):weed(m,P,.026,i+3)
    for p,n in(((-.20,.418,.02),(-.4,1,.1)),((-.175,.428,.045),(-.2,1,.4)),((-.222,.402,.045),(-.8,.7,.3)),((-.150,.420,.012),(-.1,1,0)),((-.196,.424,-.02),(-.4,1,-.3))):barn(m,p,n,.021)
    # a starfish, holding on
    M=TR(-.085,.255,.128)@RX(.12)@RZ(.4);V=[(0,0,.022)]+[((.050 if j%2==0 else .021)*math.sin(TAU*j/10),(.050 if j%2==0 else .021)*math.cos(TAU*j/10),.0) for j in range(10)];m.mesh([M@V3(*v) for v in V],[(0,1+(j+1)%10,1+j) for j in range(10)]+[tuple(range(1,11))],lambda co,n,t:lerp(C(0xb84a2a),C(0xf49a5a),.5+.5*n.y),angle=20);return fin(m)
# ------------------------------------------------------------------ the wraith: a shroud with nobody in it
SHR=lambda co,n,t:lerp(.50,1.16,.5+.5*n.y)*(1+.10*noise(co,16))
def wr_head():
    m=Model('wr_head');n=26;rows=13;Vo=[]
    for side,off in((1,0),(-1,.016)):
        V=[]
        for j in range(rows):
            v=j/(rows-1);ph=lerp(.0,2.35,v)
            for i in range(n+1):
                a=lerp(.62,TAU-.62,i/n) if v>.16 else lerp(.62*sstep(0,.16,v),TAU-.62*sstep(0,.16,v),i/n);r=.226-off;pk=.075*math.exp(-((a-math.pi)/.8)**2)*sstep(.0,.35,v)*(1-sstep(.5,.95,v));fl=.050*sstep(.72,1,v);edge=1-math.exp(-(min(i,n-i)/2.2)**2)
                V.append(V3((r+fl+pk*.4)*math.sin(a)*math.sin(ph)*(1+.05*(1-edge)),.226+(r*1.06)*math.cos(ph)+.018*math.sin(a*5+j)*sstep(.7,1,v)-.02*(1-edge)*v,(r+fl+pk)*math.cos(a)*math.sin(ph)-.018+.050*(1-edge)*math.sin(ph)*(1-.5*v)))
        Vo.append(V)
    W=n+1;V=Vo[0]+Vo[1];k=len(Vo[0]);F=[(j*W+i,j*W+i+1,(j+1)*W+i+1,(j+1)*W+i) for j in range(rows-1) for i in range(n)];Fi=[tuple(k+q for q in f[::-1]) for f in F];E=[(j*W,(j+1)*W,k+(j+1)*W,k+j*W) for j in range(rows-1)]+[((j+1)*W+n,j*W+n,k+j*W+n,k+(j+1)*W+n) for j in range(rows-1)]+[((rows-1)*W+i,(rows-1)*W+i+1,k+(rows-1)*W+i+1,k+(rows-1)*W+i) for i in range(n)]
    m.mesh(V,F+Fi+E,lambda co,nn,t:SHR(co,nn,t),zone=0,angle=60);B_(m,(0,.215,.0),.185,(.95,1,.86),paint=hexc(0x07070c),zone=None,ao=0,seg=18,rows=12);return fin(m)
def wr_eyes():
    m=Model('wr_eyes')
    for s in(1,-1):m.loft([[V3(s*(.070+x*k),.222+y*k+x*.22*1,.168-.10*(.070+x*k)+(.004 if k<.5 else 0)) for x,y in((-.032,-.006),(-.010,.012),(.020,.018),(.034,.012),(.016,-.008),(-.010,-.014))] for k in(1,.3)],lambda co,n,t:1.25,zone=3,angle=60,ao=0)
    return fin(m)
def strips(m,n,r0,r1,y0,L,seed,zone=0,rows=9,open_=0,dep=.92,paint=None,torn=.38,flare=1.0):
    rnd=random.Random(seed)
    for i in range(n):
        a0=TAU*(i-.04)/n+open_;a1=TAU*(i+1.04)/n+open_;l=L*(1-torn*rnd.random());w=rnd.uniform(.0,.35);R=[]
        for j in range(rows+1):
            u=j/rows;r=lerp(r0,r1,u**flare)+.010*math.sin(i*2.1+u*5);y=y0-l*u;q=(a0+a1)/2+.10*math.sin(u*3+i)*u;hw=(a1-a0)/2*(1-sstep(.45,1.02,u)*(.72+w*.6));R.append([V3((r+(.008 if k==1 else 0)-(.006 if k==3 else 0))*math.sin(q+hw*x),y+.004*x,(r+(.008 if k==1 else 0)-(.006 if k==3 else 0))*dep*math.cos(q+hw*x)) for k,x in enumerate((-1,0,1,0))])
        m.loft(R,paint or (lambda co,nn,t:SHR(co,nn,t)*lerp(1,.62,sstep(y0-.1,y0-L,co.y))),zone=zone,angle=60)
def wr_spine():
    m=Model('wr_spine');m.loft([[V3(w*math.sin(q),y,d*math.cos(q)) for q in[TAU*j/20 for j in range(20)]] for y,w,d in((-.04,.105,.085),(.10,.115,.090),(.24,.150,.110),(.34,.175,.118),(.40,.120,.090),(.45,.070,.060))],SHR,zone=0,angle=60)
    m.loft([[V3(w*math.sin(q),y+.012*math.sin(q*6),d*math.cos(q)) for q in[TAU*j/24 for j in range(24)]] for y,w,d in((.300,.272,.172),(.345,.268,.168),(.395,.222,.150),(.440,.150,.122),(.500,.112,.104))],SHR,zone=0,angle=60,caps=False);strips(m,13,.205,.292,.345,.25,5,torn=.34,flare=.8,dep=.66,rows=7);T_(m,[(.140*math.sin(q),.030-.018*math.cos(q),.112*math.cos(q)) for q in[TAU*j/20 for j in range(21)]],.013,6,k=1,paint=hexc(0x4a4450),zone=None)
    for i in range(3):T_(m,[(.030*i-.03,.012,.112),(.030*i-.034,-.05-.02*i,.118)],.0045,4,k=1,paint=hexc(0x6a6470),zone=None);B_(m,(.030*i-.034,-.058-.02*i,.118),.0125,(1,1.2,.7),paint=lambda co,n,t:C(0xd8d0b8)*(.75+.3*n.y),zone=None,seg=8,rows=5)
    return fin(m)
def wr_pelvis():m=Model('wr_pelvis');strips(m,12,.128,.250,.10,.66,11,rows=11,torn=.36,flare=1.1);strips(m,9,.108,.190,.09,.74,23,rows=10,torn=.42,open_=.3,flare=1.2);return fin(m)
def wr_arm():m=Model('wr_arm');T_(m,[(0,.0,0),(0,-.10,0),(0,-.255,0)],lambda u:lerp(.060,.050,u),12,paint=SHR);B_(m,(0,.004,0),.062,paint=SHR);return fin(m)
def wr_fore():
    m=Model('wr_fore');k=12;rnd=random.Random(2);LL=[.20+.085*rnd.random()+.06*max(0,-math.cos(TAU*j/k)) for j in range(k)];R=lambda off:[[V3((lerp(.052,.092,u)-off)*math.sin(TAU*j/k),.012-LL[j]*u,(lerp(.052,.100,u)-off)*math.cos(TAU*j/k)-.030*u) for j in range(k)] for u in(0,.3,.6,.85,1)]
    m.loft(R(0),SHR,zone=0,caps=False,angle=60);m.loft([r[::-1] for r in R(.007)],lambda co,n,t:.30,zone=0,caps=False,angle=60);return fin(m)
def wr_hand():m=Model('wr_hand');P=lambda co,n,t:lerp(C(0x3a4450),C(0xa8b8c4),.5+.5*n.y);T_(m,[(0,.06,0),(0,-.01,.002)],.0135,7,k=1,paint=P,zone=None);hand(m,1.6,P,None,.0088,hexc(0x16181e));return fin(m)
# ------------------------------------------------------------------ the makers' machines, on the same fifteen joints
def rustp(h=0x8a7a6a,r=0x9a5630,k=.10):return lambda co,n,t:lerp(C(h),C(r),sstep(k,k+.38,noise(co,8)+.45*noise(co,21)))*(.60+.66*(.5+.5*n.y))*(1+.05*noise(co,55))
def irn(h,s=.12):return lambda co,n,t:C(h)*(.56+.74*(.5+.5*n.y))+C(0xffffff)*s*sstep(.80,.95,n.y*.72+n.z*.52)
def rivs(m,P,r=.0085,col=0xb8ac98):
    for p,d in P:M=Matrix.Translation(V3(*p))@V3(0,1,0).rotation_difference(V3(*d).normalized()).to_matrix().to_4x4();m.lathe([(r,-.002),(r*.92,r*.35),(r*.55,r*.66),(0,r*.74)],7,lambda co,n,t:C(col)*(.62+.6*(.5+.5*n.y)),M=M,zone=None,angle=60,ao=.4)
def ringrow(n,r,y,sq=1,a0=0,z0=0):return [((r*math.sin(a),y,z0+r*sq*math.cos(a)),(math.sin(a),0,math.cos(a)/sq)) for a in[a0+TAU*i/n for i in range(n)]]
def barrel(m,pr,seg,paint,sq=.86,z0=0,**k):m.lathe(pr,seg,paint,deform=lambda v,a:V3(v.x,v.y,v.z*sq+z0),**{**dict(zone=None,angle=35),**k})
def piston(m,a,b,r,rod=.55,cut=.52,p1=None,p2=None):
    a,b=V3(*a),V3(*b);c=a.lerp(b,cut);m.tube([a,c],r,12,p1 or rustp(),zone=None,angle=40);m.tube([c-(b-a).normalized()*.012,c+(b-a).normalized()*.004],r*1.20,12,irn(0x5a5650),zone=None,angle=30);m.tube([c,b],r*rod,10,p2 or irn(0xb0aca4,.3),zone=None,angle=40)
def knob(m,p,r,paint,sq=(1,1,1),seg=14):ball(m,1,paint,M=TR(*p)@Matrix.Diagonal((r*sq[0],r*sq[1],r*sq[2],1)),seg=seg,rows=8,zone=None)
def lens(m,p,d,r,rim=0x4a4640,deep=.35):
    M=Matrix.Translation(V3(*p))@V3(0,1,0).rotation_difference(V3(*d).normalized()).to_matrix().to_4x4();m.lathe([(r*1.42,-r*.7),(r*1.46,r*.10),(r*1.30,r*.32),(r*1.04,r*.30),(r*1.02,r*.05)],18,irn(rim),M=M,zone=None,angle=35);m.lathe([(r*math.sin(a),r*deep*math.cos(a)+r*.02) for a in(1.5,1.1,.7,.35,0)],16,lambda co,n,t:1.05+.35*max(0,n.y),M=M,zone=3,angle=70,ao=0);ball(m,r*.20,hexc(0xffffff),M=M@TR(r*.30,r*.36,-r*.30),seg=7,rows=4,zone=None,ao=0)
def claw3(m,p1,r=.0125,L=.06):
    for a in(-.62,.62,2.9 if 0 else math.pi):
        s,c=math.sin(a),math.cos(a);P=[(s*.028,-.040,c*.024+.004),(s*.046,-.072,c*.042+.012),(s*.036,-.104,c*.030+.022)];T_(m,P,lambda u:r*(1-.42*u),8,k=3,paint=p1,zone=None);knob(m,P[0],r*1.25,irn(0x4a4640),seg=8)
def ru_head():
    m=Model('ru_head');m.lathe([(.060,.018),(.128,.030),(.176,.060),(.186,.120),(.178,.215),(.150,.285),(.098,.338),(.040,.360),(0,.363)],22,rustp(),zone=None,angle=40);m.lathe([(.186,.092),(.200,.096),(.200,.124),(.186,.128)],22,irn(0x5a5048),caps=False,closed=True if 0 else True,zone=None,angle=30);rivs(m,ringrow(14,.200,.110))
    m.loft([[V3(x*w,y,z) for x in(-1,1)]+[V3(x*w*.86,y,z-.05) for x in(1,-1)] for y,w,z in((.150,.112,.176),(.262,.100,.166))],hexc(0x120e0c),zone=None,angle=30,ao=0);lens(m,(.046,.206,.172),(.10,0,1),.034);lens(m,(-.052,.206,.170),(-.10,0,1),.024)
    for i in range(5):m.box((.012,.052,.014),irn(0x4a4640),.003,segs=1,M=TR(-.048+.024*i,.062,.176-.4*(-.048+.024*i)**2*10),zone=None)
    T_(m,[(.150,.250,-.040),(.176,.330,-.060),(.150,.392,-.050)],.016,8,k=4,paint=irn(0x6a5a4a),zone=None);knob(m,(.150,.398,-.050),.022,irn(0xb08a40,.3));T_(m,[(0,.02,0),(0,-.07,0)],.060,14,k=1,paint=irn(0x4a4640),zone=None)
    return fin(m)
def ru_spine():
    m=Model('ru_spine');barrel(m,[(.070,-.060),(.128,-.046),(.168,.0),(.196,.090),(.206,.190),(.196,.285),(.160,.350),(.090,.390),(0,.396)],24,rustp());[barrel(m,[(r,y-.012),(r+.013,y-.008),(r+.013,y+.008),(r,y+.012)],24,irn(0x5a5048),caps=False) for r,y in((.174,.030),(.199,.270))];rivs(m,[((p[0],p[1],p[2]),d) for p,d in ringrow(16,.188,.030,.86)+ringrow(16,.213,.270,.86)])
    m.lathe([(.050,-.01),(.054,.008),(.046,.012),(0,.010)],18,lambda co,n,t:C(0xe8e0c8)*(.9+.1*n.z) if t<999 else 0,M=TR(-.075,.175,.158)@RX(math.pi/2)@RZ(.38),zone=None,angle=30);m.box((.005,.036,.004),hexc(0xb82a1e),.001,segs=1,M=TR(-.070,.188,.176)@RZ(-.7)@RY(-.38),zone=None)
    for i in range(4):m.box((.078,.010,.014),irn(0x3a3430),.003,segs=1,M=TR(.070,.120+.030*i,.158)@RY(.40),zone=None)
    for x in(.085,-.085):T_(m,[(x,.300,-.140),(x,.400,-.190),(x*1.05,.520,-.200)],.032,12,k=4,paint=irn(0x5a5048),zone=None);m.lathe([(.030,0),(.044,.004),(.046,.040),(.034,.044),(.030,.010)],14,rustp(0x6a5a4a),M=TR(x*1.05,.505,-.200),zone=None,angle=30)
    T_(m,[(.12,.30,.10),(.17,.24,.13),(.175,.13,.10),(.13,.05,.08)],.012,8,k=5,paint=irn(0xa87038,.25),zone=None);both(lambda s:(knob(m,(s*.206,.360,0),.066,irn(0x5a5048)),barrel(m,[(.080,-.012),(.092,.010),(.070,.060),(0,.078)],14,rustp(),sq=1,M=TR(s*.215,.368,0)@RZ(-s*.55))));return fin(m)
def ru_pelvis():m=Model('ru_pelvis');barrel(m,[(.050,-.085),(.120,-.070),(.150,-.020),(.150,.040),(.118,.080),(.080,.095)],20,rustp());rivs(m,ringrow(12,.153,.010,.86));m.box((.100,.120,.018),rustp(0x7a6a5a),.006,M=TR(0,-.060,.118)@RX(-.10),zone=None);both(lambda s:knob(m,(s*.095,-.004,0),.062,irn(0x4a4640)));return fin(m)
def ru_arm():m=Model('ru_arm');knob(m,(0,0,0),.056,irn(0x4a4640));piston(m,(0,-.030,0),(0,-.235,0),.044);m.box((.016,.110,.050),rustp(),.004,M=TR(.044,-.090,0),zone=None);rivs(m,[((.053,-.055,0),(1,0,0)),((.053,-.125,0),(1,0,0))]);return fin(m)
def ru_fore():m=Model('ru_fore');knob(m,(0,0,0),.046,irn(0x4a4640));barrel(m,[(.036,-.020),(.056,-.040),(.066,-.110),(.066,-.180),(.054,-.200),(.030,-.206)],14,rustp(),sq=1);barrel(m,[(.062,-.158),(.074,-.154),(.074,-.176),(.062,-.180)],14,irn(0x5a5048),sq=1,caps=False);rivs(m,ringrow(8,.076,-.166),.007);return fin(m)
def ru_hand():m=Model('ru_hand');knob(m,(0,-.012,0),.036,irn(0x4a4640));m.lathe([(.040,-.030),(.044,-.044),(.030,-.054),(0,-.056)],12,rustp(),zone=None,angle=35);claw3(m,irn(0x8a7a6a),.0145);return fin(m)
def ru_leg():m=Model('ru_leg');knob(m,(0,0,0),.060,irn(0x4a4640));piston(m,(0,-.030,0),(0,-.285,0),.056,.60,.58);T_(m,[(.050,-.06,-.02),(.066,-.15,-.03),(.045,-.26,-.02)],.013,8,k=4,paint=irn(0xa87038,.25),zone=None);return fin(m)
def ru_shin():m=Model('ru_shin');knob(m,(0,0,0),.056,irn(0x4a4640));m.lathe([(.040,.020),(.052,.024),(.050,.036),(0,.040)],12,rustp(),M=TR(0,0,.040)@RX(math.pi/2),zone=None,angle=35);barrel(m,[(.040,-.030),(.060,-.060),(.070,-.150),(.076,-.230),(.064,-.250),(.030,-.256)],14,rustp(),sq=1);rivs(m,ringrow(8,.077,-.215),.0075);return fin(m)
def ru_foot():
    m=Model('ru_foot');knob(m,(0,-.004,0),.046,irn(0x4a4640));m.loft([[V3(x*w,y,z0+d*z) for x,z in((-.7,-1),(.7,-1),(1,-.5),(1,.55),(.6,1),(-.6,1),(-1,.55),(-1,-.5))] for y,w,d,z0 in((-.070,.078,.120,.030),(-.050,.080,.122,.030),(-.024,.060,.088,.022),(-.006,.040,.050,.010))],rustp(),zone=None,angle=35);rivs(m,[((x*.050,-.034,.030+z*.072),(x*.3,1,z*.3)) for x in(1,-1) for z in(1,-1)],.008);return fin(m)
# the furnace-bodied ones: the Engine-Warden and the War-Engine
BLK=lambda h=0x5a4438:rustp(h,0x7a3a1e,.22);BRS=irn(0xb88a3c,.35);EMB=lambda co,n,t:1.0+.35*noise(co,24)
def wn_head():
    m=Model('wn_head');m.loft([[V3(x*w,y,z0+d*z) for x,z in((-.55,1),(.55,1),(1,.45),(1,-.55),(.5,-1),(-.5,-1),(-1,-.55),(-1,.45))] for y,w,d,z0 in((.010,.128,.135,.010),(.070,.162,.170,.012),(.200,.168,.172,.0),(.285,.140,.146,-.008),(.330,.080,.086,-.014))],BLK(),zone=None,angle=30)
    m.loft([[V3(x,y,z) for x,z in((-.128,.176),(.128,.176),(.128,.120),(-.128,.120))] for y in(.166,.206)],hexc(0x0c0806),zone=None,angle=30,ao=0);m.box((.036,.150,.05),hexc(0x0c0806),.002,M=TR(0,.095,.160),zone=None,ao=0);m.box((.232,.016,.010),EMB,.003,M=TR(0,.187,.1765),zone=3,ao=0);m.box((.014,.112,.010),EMB,.003,M=TR(0,.100,.1845),zone=3,ao=0)
    both(lambda s:(m.box((.092,.030,.026),BRS,.006,M=TR(s*.074,.226,.170)@RZ(-s*.16)@RY(s*.16),zone=None),m.box((.092,.100,.024),BLK(0x4a3a32),.008,M=TR(s*.080,.092,.172)@RY(s*.30),zone=None),horn_(m,[(s*.140,.250,0),(s*.225,.300,.010),(s*.262,.390,.040),(s*.240,.480,.080)],.036,0x4a3a32,0xb88a3c),[m.box((.060,.008,.030),hexc(0x0c0806),.002,segs=1,M=TR(s*.082,.070+.022*i,.186)@RY(s*.30),zone=None,ao=0) for i in range(3)]))
    m.loft([[V3(x*.016,y,z) for x in(-1,1)]+[V3(x*.016,y-.03,z-.03) for x in(1,-1)] for y,z in((.300,.110),(.372,.040),(.380,-.040),(.330,-.120))],BRS,zone=None,angle=40);T_(m,[(0,.03,0),(0,-.08,0)],.078,14,k=1,paint=irn(0x3a322c),zone=None);return fin(m)
def horn_(m,pts,r,col,tip):
    P=spline([V3(*p) for p in pts],6);n=len(P);m.tube(P,lambda u:r*(1-u**1.3)+r*.06,10,lambda co,nn,t:lerp(C(col),C(tip),sstep(.55,.62,min(range(n),key=lambda i:(P[i]-co).length_squared)/(n-1)))*(.62+.62*(.5+.5*nn.y)),angle=50,zone=None)
def wn_spine():
    m=Model('wn_spine');barrel(m,[(.080,-.070),(.160,-.050),(.196,.010),(.236,.120),(.250,.230),(.228,.330),(.150,.394),(0,.410)],24,BLK(),sq=.90);[barrel(m,[(r,y-.016),(r+.016,y-.011),(r+.016,y+.011),(r,y+.016)],24,irn(0x3a322c),sq=.90,caps=False) for r,y in((.204,.025),(.247,.300))];rivs(m,ringrow(18,.222,.025,.90)+ringrow(18,.264,.300,.90),.010)
    # the furnace door, with the fire showing through its bars
    Y=.160;m.lathe([(.104,-.02),(.112,.012),(.098,.022),(.086,.016),(.084,-.004)],22,BRS,M=TR(0,Y,.212)@RX(math.pi/2),zone=None,angle=35);m.lathe([(.086,0),(.05,.004),(0,.006)],22,lambda co,n,t:1.0+.30*noise(co,20)+.35*sstep(.09,0,(co-V3(0,Y,.21)).length),M=TR(0,Y,.2235)@RX(math.pi/2),zone=3,angle=60,ao=0)
    for x in(-.050,-.017,.017,.050):T_(m,[(x,Y-.082*math.cos(x*13),.234),(x,Y+.082*math.cos(x*13),.234)],.0085,7,k=1,paint=irn(0x2a2420),zone=None)
    T_(m,[(-.080,Y+.006,.236),(.080,Y+.006,.236)],.0085,7,k=1,paint=irn(0x2a2420),zone=None)
    for x in(.110,-.110):T_(m,[(x,.300,-.170),(x*1.1,.430,-.230),(x*1.1,.600,-.235)],.046,14,k=4,paint=BLK(0x4a3a32),zone=None);m.lathe([(.044,0),(.062,.004),(.066,.050),(.050,.056),(.042,.014)],16,BRS,M=TR(x*1.1,.585,-.235),zone=None,angle=30);m.lathe([(.042,0),(0,.004)],12,EMB,M=TR(x*1.1,.612,-.235),zone=3,ao=0)
    both(lambda s:(knob(m,(s*.225,.360,0),.085,irn(0x3a322c)),[m.loft([[V3(s*(.165+r*math.sin(a)*1.0),.372+h+r*math.cos(a)*.86,z) for a in[lerp(-.35,1.9,j/8) for j in range(9)]]+[V3(s*(.165+(r-.016)*math.sin(a)),.372+h+(r-.016)*math.cos(a)*.86,z) for a in[lerp(1.9,-.35,j/8) for j in range(9)]] for z in(-.115+.02*k,.115-.02*k)],BLK() if k else BRS,zone=None,angle=35) for k,(r,h) in enumerate(((.150,.0),(.140,.030)))],rivs(m,[((s*(.165+.152*math.sin(a)),.372+.152*math.cos(a)*.86,z),(s*math.sin(a),math.cos(a),0)) for a in(.3,.95,1.6) for z in(-.095,.095)],.010)));return fin(m)
def wn_pelvis():m=Model('wn_pelvis');barrel(m,[(.060,-.090),(.150,-.070),(.182,-.010),(.180,.050),(.130,.090)],20,BLK(),sq=.88);[m.box((.092,.170,.020),BLK(0x4a3a32),.010,M=TR(x,-.085,.148-abs(x)*.35)@RZ(x*.9)@RX(-.08)@RY(x*3),zone=None) for x in(-.098,0,.098)];rivs(m,[((x,-.020,.166-abs(x)*.35),(x*2,0,1)) for x in(-.098,0,.098)],.012);both(lambda s:knob(m,(s*.098,-.004,0),.070,irn(0x3a322c)));return fin(m)
def wn_arm():m=Model('wn_arm');knob(m,(0,0,0),.070,irn(0x3a322c));barrel(m,[(.050,-.010),(.078,-.040),(.082,-.120),(.070,-.190),(.050,-.214)],14,BLK(),sq=1);piston(m,(.060,-.050,-.030),(.040,-.240,-.020),.018,p1=irn(0x4a4038),p2=irn(0xc8b07a,.3));return fin(m)
def wn_fore():m=Model('wn_fore');knob(m,(0,0,0),.062,irn(0x3a322c));barrel(m,[(.050,-.018),(.080,-.045),(.098,-.120),(.102,-.180),(.086,-.206),(.040,-.212)],16,BLK(),sq=1);barrel(m,[(.096,-.150),(.112,-.146),(.112,-.174),(.096,-.178)],16,BRS,sq=1,caps=False);rivs(m,ringrow(9,.114,-.160),.009);return fin(m)
def wn_hand():
    m=Model('wn_hand');knob(m,(0,-.010,0),.050,irn(0x3a322c));m.box((.110,.070,.090),BLK(0x4a3a32),.014,M=TR(0,-.052,.006),zone=None)
    for i in range(3):x=-.036+.036*i;T_(m,[(x,-.080,.020),(x,-.112,.050),(x,-.108,.088),(x,-.078,.092)],.0185,9,k=3,paint=irn(0x6a5a4c),zone=None)
    T_(m,[(.050,-.040,.030),(.066,-.070,.062),(.046,-.082,.090)],.0175,9,k=3,paint=irn(0x6a5a4c),zone=None);return fin(m)
def wn_leg():m=Model('wn_leg');knob(m,(0,0,0),.074,irn(0x3a322c));barrel(m,[(.055,-.010),(.086,-.040),(.090,-.150),(.074,-.250),(.050,-.272)],14,BLK(),sq=1.04);piston(m,(.070,-.060,-.030),(.050,-.290,-.030),.020,p1=irn(0x4a4038),p2=irn(0xc8b07a,.3));return fin(m)
def wn_shin():m=Model('wn_shin');knob(m,(0,0,0),.066,irn(0x3a322c));m.loft([[V3(x*w,y,z) for x,z in((-1,.05),(-.6,.088),(.6,.088),(1,.05))]+[V3(x*w,y,z-.02) for x,z in((1,.05),(.6,.088),(-.6,.088),(-1,.05))] for y,w in((.062,.030),(.030,.062),(-.030,.064))],BRS,zone=None,angle=30);barrel(m,[(.050,-.030),(.080,-.060),(.096,-.170),(.104,-.236),(.084,-.256),(.040,-.262)],16,BLK(),sq=1);rivs(m,ringrow(9,.106,-.222),.0095);return fin(m)
def wn_foot():
    m=Model('wn_foot');knob(m,(0,-.004,0),.056,irn(0x3a322c));m.loft([[V3(x*w,y,z0+d*z) for x,z in((-.75,-1),(.75,-1),(1,-.6),(1,.6),(.7,1),(-.7,1),(-1,.6),(-1,-.6))] for y,w,d,z0 in((-.070,.098,.142,.034),(-.044,.100,.144,.034),(-.012,.070,.096,.022),(.006,.046,.056,.010))],BLK(),zone=None,angle=35);[m.box((.050,.026,.040),BRS,.007,M=TR(x,-.052,.182-abs(x)*.25),zone=None) for x in(-.056,0,.056)];return fin(m)
# a suit of plate with nothing in it but a light
PLT=lambda a=.62,b=1.20:lambda co,n,t:lerp(a,b,.5+.5*n.y)+.35*sstep(.84,.97,n.y*.72+n.z*.52)
def shell(m,pr,seg,th=.010,sq=1,M=None,zone=0,paint=None,cut=None):
    p=paint or PLT();df=lambda v,a:V3(v.x,v.y+(cut(a) if cut else 0),v.z*sq);n=len(pr);m.lathe(pr+[(max(.001,r-th),y) for r,y in pr[::-1]]+[pr[0]],seg,lambda co,nn,t:p(co,nn,t),deform=df,M=M,zone=zone,angle=32,caps=False)
def trimr(m,r,y,sq=1,w=.012,cut=None,M=None):shell(m,[(r,y-w),(r+.007,y-w*.7),(r+.007,y+w*.7),(r,y+w)],22,.006,sq,M,zone=2,cut=cut)
def sh_head():
    m=Model('sh_head');df=lambda a:.018*math.cos(a);shell(m,[(.120,.030),(.158,.070),(.178,.150),(.182,.215),(.160,.300),(.104,.362),(.030,.392),(.006,.396)],24,.012,1.06);B_(m,(0,.200,.0),.158,(1,1.08,1.04),paint=hexc(0x05060a),zone=None,ao=0)
    m.loft([[V3((r+.012)*math.sin(a),y+dy*math.cos(a*1.3),(r+.012)*1.06*math.cos(a)) for a in[lerp(-1.15,1.15,j/12) for j in range(13)]]+[V3((r)*math.sin(a),y+dy*math.cos(a*1.3)-.002,(r)*1.06*math.cos(a)) for a in[lerp(1.15,-1.15,j/12) for j in range(13)]] for y,r,dy in((.206,.182,.030),(.150,.180,.012),(.060,.160,-.030),(.022,.138,-.040))],PLT(.55,1.08),zone=0,angle=30)
    m.loft([[V3((r)*math.sin(a),y+.030*math.cos(a*1.3),(r)*1.06*math.cos(a)) for a in[lerp(-1.0,1.0,j/12) for j in range(13)]]+[V3((r-.03)*math.sin(a),y+.030*math.cos(a*1.3),(r-.03)*1.06*math.cos(a)) for a in[lerp(1.0,-1.0,j/12) for j in range(13)]] for y,r in((.206,.186),(.236,.185))],hexc(0x05060a),zone=None,angle=30,ao=0)
    both(lambda s:(B_(m,(s*.066,.250,.176),.020,(1.5,.62,.6),paint=lambda co,n,t:1.25,zone=3,ao=0,R=RY(s*.36)@RZ(s*.22)),[m.box((.006,.034,.004),hexc(0x05060a),.001,segs=1,M=TR(s*(.030+.022*i),.092,.186-.0012*(i+1)**3)@RY(s*(.18+.12*i)),zone=None,ao=0) for i in range(3)]));m.loft([[V3(x*.013,y,z) for x in(-1,1)]+[V3(x*.013,y-.022,z-.02) for x in(1,-1)] for y,z in((.268,.196),(.350,.130),(.408,.020),(.396,-.090),(.320,-.176))],PLT(.7,1.3),zone=2,angle=40)
    T_(m,[(0,.402,-.020),(-.02,.480,-.100),(-.03,.450,-.220),(-.02,.330,-.300)],lambda u:.034*math.sin(math.pi*min(1,.25+u*.75))**.7+.003,9,k=5,zone=1,squash=.6);return fin(m)
def sh_spine():
    m=Model('sh_spine');shell(m,[(.096,.030),(.132,.050),(.176,.140),(.196,.230),(.184,.310),(.130,.370),(.086,.392)],24,.012,.84,cut=lambda a:-.020*math.cos(a)*(1 if math.cos(a)>0 else 0));B_(m,(0,.180,0),.070,(1,1.3,.9),paint=lambda co,n,t:1.15,zone=3,ao=0);[shell(m,[(r,y-.020),(r+.016,y-.016),(r+.004,y+.016),(r-.010,y+.020)],22,.009,.84) for r,y in((.128,.004),(.140,-.030))];trimr(m,.196,.232,.84);trimr(m,.092,.390,.90,.010)
    m.loft([[V3(x*w,y,z) for x,z in((-1,.146),(0,.178+dz),(1,.146))]+[V3(x*w*.9,y,z-.02) for x,z in((1,.146),(0,.178+dz),(-1,.146))] for y,w,dz in((.070,.010,.0),(.180,.034,.010),(.300,.020,.0))],PLT(.7,1.3),zone=2,angle=30)
    both(lambda s:([shell(m,[(.112-.014*k,-.012),(.118-.014*k,.010),(.094-.012*k,.056),(.040,.082),(.004,.088)],16,.010,1.1,M=TR(s*(.222+.012*k),.366-.052*k+.03*(k==0),0)@RZ(-s*(.72+.22*k))) for k in range(3)],rivs(m,[((s*.235,.412,z),(s*.5,1,0)) for z in(-.06,.06)],.009,0xc8b070)));T_(m,[(.0,.36,-.15),(.02,.20,-.20),(-.02,.0,-.215),(.03,-.26,-.20)],lambda u:.115*(1-.35*u) if u<.92 else .05,7,k=5,zone=1,squash=.10);return fin(m)
def sh_pelvis():
    m=Model('sh_pelvis');shell(m,[(.146,-.030),(.150,.010),(.138,.050)],22,.010,.86);trimr(m,.150,.012,.86);T_(m,[(0,.09,0),(0,-.02,0)],.030,8,k=1,paint=lambda co,n,t:1.0,zone=3,ao=0)
    for a in(-.55,.55,math.pi-.55,math.pi+.55,-1.45,1.45):
        M=RY(a);[m.loft([[M@V3(x*w,y,z+(.010 if abs(x)<.5 else 0)) for x in(-1,-.3,.3,1)]+[M@V3(x*w,y,z-.009+(.010 if abs(x)<.5 else 0)) for x in(1,.3,-.3,-1)] for y,w,z in((-.020-.062*k,.052+.004*k,.128+.014*k),(-.098-.062*k,.056+.004*k,.150+.016*k))],PLT(.60,1.15),zone=0,angle=30) for k in(0,1)]
    return fin(m)
def sh_arm():m=Model('sh_arm');shell(m,[(.052,-.215),(.060,-.200),(.064,-.100),(.056,-.040)],14,.009);T_(m,[(0,.0,0),(0,-.25,0)],.018,7,k=1,paint=lambda co,n,t:1.0,zone=3,ao=0);return fin(m)
def sh_fore():m=Model('sh_fore');shell(m,[(.046,-.205),(.058,-.190),(.066,-.100),(.060,-.030)],14,.009);trimr(m,.050,-.198);shell(m,[(.034,-.030),(.058,-.014),(.052,.022),(.020,.044),(.004,.048)],12,.009,M=RX(-.5));T_(m,[(0,.0,0),(0,-.23,0)],.015,7,k=1,paint=lambda co,n,t:1.0,zone=3,ao=0);return fin(m)
def sh_hand():
    m=Model('sh_hand');shell(m,[(.036,-.012),(.052,.010),(.056,.026)],12,.008);m.box((.070,.046,.036),PLT(),.008,M=TR(0,-.030,.004),zone=0)
    for i in range(4):x=-.0275+.0183*i;T_(m,[(x,-.050,.008),(x,-.072,.026),(x,-.070,.052),(x,-.052,.056)],.0098,7,k=3,paint=PLT(),zone=0)
    T_(m,[(.034,-.022,.020),(.044,-.042,.040),(.030,-.052,.058)],.0098,7,k=3,paint=PLT(),zone=0);return fin(m)
def sh_leg():m=Model('sh_leg');shell(m,[(.058,-.262),(.068,-.245),(.080,-.130),(.076,-.040)],16,.009,1.05);T_(m,[(0,.0,0),(0,-.30,0)],.022,7,k=1,paint=lambda co,n,t:1.0,zone=3,ao=0);return fin(m)
def sh_shin():m=Model('sh_shin');shell(m,[(.046,-.250),(.062,-.235),(.072,-.110),(.062,-.040)],16,.009,1.08);shell(m,[(.040,-.034),(.064,-.012),(.056,.026),(.022,.050),(.004,.054)],14,.009,M=TR(0,0,.012)@RX(.9));trimr(m,.050,-.244,1.08);T_(m,[(0,.0,0),(0,-.27,0)],.017,7,k=1,paint=lambda co,n,t:1.0,zone=3,ao=0);return fin(m)
def sh_foot():m=Model('sh_foot');[m.loft([[V3(w*math.sin(a),y0+h*max(-.3,math.cos(a)),z) for a in[TAU*j/12 for j in range(12)]] for z,w,h,y0 in((z0,w,h,-.048),(z0+.048,w*.94,h*.80,-.052))],PLT(),zone=0,angle=40) for z0,w,h in((-.060,.046,.060),(-.016,.052,.058),(.026,.054,.046),(.066,.050,.034))];m.loft([[V3(w*math.sin(a),-.056+h*max(-.3,math.cos(a)),z) for a in[TAU*j/12 for j in range(12)]] for z,w,h in((.110,.044,.026),(.150,.022,.016),(.172,.004,.006))],PLT(),zone=2,angle=40);return fin(m)
# the brass clerks that kept the makers' books: the Tally-Keeper, and the Auditor, who is one of them grown large
BR=lambda a=.60,b=1.22:lambda co,n,t:lerp(a,b,.5+.5*n.y)+.30*sstep(.82,.96,n.y*.72+n.z*.52)
def cog(m,M,r,n,th,paint,hole=.42,**k):
    P=[]
    for i in range(n*4):a=TAU*i/(n*4);q=r*(1.0 if i%4 in(0,1) else .84);P.append((q*math.sin(a),q*math.cos(a)))
    m.loft([[M@V3(x*s,y,z*s) for x,z in P] for y,s in((-th/2,.97),(-th*.3,1),(th*.3,1),(th/2,.97))],paint,angle=28,**k)
    m.lathe([(r*.30,th*.52),(r*.30,th*.85),(r*.14,th*.95),(0,th*.95)],12,irn(0x5a4a38),M=M,zone=None,angle=30)
    for i in range(4):a=TAU*(i+.5)/4;m.lathe([(r*.13,th*.51),(0,th*.52)],8,hexc(0x2a2018),M=M@Matrix.Translation(V3(r*.56*math.sin(a),0,r*.56*math.cos(a))),zone=None,ao=0)
FZ=lambda x,y,z,rx=0:TR(x,y,z)@RX(math.pi/2+rx)
def ta_head():        # a clock face for a face, one eye in the middle of it, and beads on wires above
    m=Model('ta_head');shell(m,[(.040,.012),(.070,.020),(.092,.050)],18,.010,1,None);M=FZ(0,.205,-.030)
    m.lathe([(.150,-.050),(.172,-.030),(.176,.120),(.166,.150),(.150,.152),(.146,.136)],30,BR(),M=M,zone=0,angle=30);m.lathe([(.146,.134),(0,.136)],30,lambda co,n,t:C(0xf4ecd4)*(.94+.05*n.y),M=M,zone=None,angle=60,ao=.3);m.lathe([(.150,-.050),(.100,-.075),(0,-.080)],24,BR(),M=M,zone=0,angle=40)
    for i in range(12):a=TAU*i/12;m.box((.010 if i%3 else .016,.024 if i%3 else .034,.004),hexc(0x3a2a1a),.001,segs=1,M=TR(0,.205,.108)@RZ(-a)@TR(0,.122,0),zone=None,ao=0)
    lens(m,(0,.205,.106),(0,0,1),.046,0x8a6a30,.45);[m.box((.012,L,.006),irn(0x2a2018),.002,segs=1,M=TR(0,.205,.116)@RZ(a)@TR(0,L/2+.040,0),zone=None) for a,L in((.75,.050),(-1.35,.072))]
    both(lambda s:(T_(m,[(s*.176,.205,.020),(s*.200,.300,.010),(s*.170,.420,0)],.0085,7,k=4,paint=BR(),zone=2),knob(m,(s*.178,.205,.020),.022,irn(0x5a4a38))))
    for j,y in enumerate((.385,.420)):
        T_(m,[(-.172+.004*j,y,0),(.172-.004*j,y,0)],.0045,6,k=1,paint=irn(0x5a4a38),zone=None)
        for i in range(5):x=(-.120+.040*i+(.05 if i>2-j else -.02));m.lathe([(.004,-.013),(.017,-.007),(.019,0),(.017,.007),(.004,.013)],10,irn((0xb83a2e,0x2e6a8a)[(i+j)%2],.25),M=TR(x,y,0)@RZ(math.pi/2),zone=None,angle=50)
    T_(m,[(0,.03,-.01),(0,-.07,0)],.030,10,k=1,paint=irn(0x5a4a38),zone=None);[shell(m,[(.030,-.05+.022*i),(.040,-.044+.022*i),(.030,-.036+.022*i)],12,.004,1,None,2) for i in range(3)];return fin(m)
def ta_spine():       # a cage of ribs with the works turning in it, and the running total on a strip of paper
    m=Model('ta_spine');[shell(m,[(r,y-.014),(r+.010,y-.010),(r+.010,y+.010),(r,y+.014)],24,.010,.80) for r,y in((.120,.000),(.176,.330),(.150,.375))]
    for i in range(9):
        a=TAU*i/9+.35
        if abs(((a+math.pi)%TAU)-math.pi)<.42:continue
        T_(m,[(.124*math.sin(a),.0,.100*math.cos(a)),(.200*math.sin(a),.150,.160*math.cos(a)),(.182*math.sin(a),.330,.146*math.cos(a))],.0125,8,k=5,paint=BR(),zone=0)
    cog(m,FZ(-.040,.215,.085),.082,12,.020,irn(0xb88a3c,.3),zone=None);cog(m,FZ(.066,.132,.075),.060,10,.020,irn(0x8a8a8e,.3),zone=None);cog(m,FZ(-.052,.082,.060),.044,9,.018,irn(0xa86a38,.3),zone=None);knob(m,(0,.17,-.02),.062,irn(0x4a4038));T_(m,[(0,-.05,-.02),(0,.40,-.02)],.030,10,k=1,paint=irn(0x5a4a38),zone=None)
    P=spline([V3(.060,.250,.135),V3(.074,.205,.176),V3(.070,.110,.190),V3(.078,-.020,.182),V3(.066,-.140,.176),V3(.084,-.230,.196),V3(.070,-.270,.232)],4);m.loft([[p+V3(-.032,0,0),p+V3(.032,0,0),p+V3(.032,0,-.003),p+V3(-.032,0,-.003)] for p in P],lambda co,n,t:C(0xf6f0dc)*(.80+.24*n.z)*(1-.45*(math.sin(co.y*190)>.55)*(abs(co.x-.072)<.024)),zone=None,angle=60);m.box((.092,.024,.030),BR(),.006,M=TR(.062,.262,.130),zone=2)
    both(lambda s:(knob(m,(s*.212,.362,0),.046,irn(0x5a4a38)),shell(m,[(.074,-.008),(.080,.012),(.058,.052),(.022,.070),(.004,.072)],16,.008,1,TR(s*.216,.368,0)@RZ(-s*.6)),T_(m,[(s*.150,.350,0),(s*.215,.362,0)],.024,9,k=1,paint=irn(0x5a4a38),zone=None)));return fin(m)
def ta_pelvis():
    m=Model('ta_pelvis');shell(m,[(.080,-.060),(.128,-.040),(.140,.020),(.122,.070),(.080,.090)],22,.010,.84);cog(m,FZ(0,.016,.116),.050,10,.016,irn(0xb88a3c,.3),zone=None)
    for i in range(7):a=lerp(-1.25,1.25,i/6)+math.pi;M=RY(a);m.loft([[M@V3(x*.034,y,.118-(y+.02)*.25+.006*(1-abs(x))) for x in(-1,0,1)]+[M@V3(x*.034,y,.110-(y+.02)*.25) for x in(1,0,-1)] for y in(-.02,-.13,-.22,-.24)],BR(.5,1.1),zone=0,angle=30)
    both(lambda s:knob(m,(s*.092,-.004,0),.052,irn(0x5a4a38)));return fin(m)
def rodlimb(m,L,r,z0=0):T_(m,[(0,-.02,0),(0,-L+.02,0)],r,10,k=1,paint=BR(),zone=0);T_(m,[(r*2.0,-.035,-.006),(r*2.0,-L+.035,-.006)],r*.42,7,k=1,paint=irn(0x8a8a8e,.3),zone=None);[shell(m,[(r*1.0,y-.010),(r*1.55,y-.007),(r*1.55,y+.007),(r*1.0,y+.010)],12,.004,1,None,2) for y in(-.045,-L+.045)]
def ta_arm():m=Model('ta_arm');knob(m,(0,0,0),.040,irn(0x5a4a38));rodlimb(m,.25,.0235);cog(m,TR(.030,0,0)@RZ(-math.pi/2),.040,9,.014,irn(0xb88a3c,.3),zone=None);return fin(m)
def ta_fore():m=Model('ta_fore');knob(m,(0,0,0),.036,irn(0x5a4a38));rodlimb(m,.23,.0205);shell(m,[(.036,-.215),(.050,-.200),(.044,-.120),(.030,-.105)],14,.007);cog(m,TR(.028,0,0)@RZ(-math.pi/2),.034,8,.013,irn(0xb88a3c,.3),zone=None);return fin(m)
def ta_hand():
    m=Model('ta_hand');knob(m,(0,-.008,0),.026,irn(0x5a4a38));m.box((.066,.040,.026),BR(),.007,M=TR(0,-.036,.004),zone=0)
    for i in range(3):x=-.022+.022*i;T_(m,[(x,-.054,.006),(x*1.1,-.092,.018),(x*1.05,-.114,.046)],lambda u:.0080*(1-.35*u),7,k=4,paint=BR(),zone=0);B_(m,(x*1.1,-.092,.018),.0098,paint=BR(),zone=2,seg=8,rows=5);T_(m,[(x*1.05,-.114,.046),(x*1.0,-.120,.074)],lambda u:.0050*(1-u)+.0008,6,k=1,paint=hexc(0x2a2a3a),zone=None)
    T_(m,[(.032,-.030,.010),(.050,-.054,.030),(.036,-.070,.056)],lambda u:.0080*(1-.35*u),7,k=4,paint=BR(),zone=0);return fin(m)
def ta_leg():m=Model('ta_leg');knob(m,(0,0,0),.046,irn(0x5a4a38));rodlimb(m,.30,.0290);return fin(m)
def ta_shin():m=Model('ta_shin');knob(m,(0,0,0),.042,irn(0x5a4a38));rodlimb(m,.27,.0255);shell(m,[(.040,-.250),(.056,-.236),(.052,-.150),(.036,-.130)],14,.007);cog(m,TR(.034,0,0)@RZ(-math.pi/2),.040,9,.014,irn(0xb88a3c,.3),zone=None);return fin(m)
def ta_foot():
    m=Model('ta_foot');knob(m,(0,-.006,0),.034,irn(0x5a4a38));[T_(m,[(0,-.012,0),(.060*math.sin(a),-.034,.060*math.cos(a)),(.098*math.sin(a),-.060,.098*math.cos(a))],lambda u:.0165*(1-.25*u),8,k=4,paint=BR(),zone=0) for a in(0,2.1,-2.1)];[B_(m,(.098*math.sin(a),-.058,.098*math.cos(a)),.0225,(1,.55,1),paint=BR(),zone=2,seg=10,rows=6) for a in(0,2.1,-2.1)];return fin(m)
def ta_x_scales():    # the Auditor carries a balance on its shoulders
    m=Model('ta_x_scales');T_(m,[(0,.36,-.06),(0,.62,-.13)],.018,9,k=1,paint=BR(),zone=2);T_(m,[(-.340,.600,-.13),(-.17,.635,-.13),(0,.650,-.13),(.17,.635,-.13),(.340,.600,-.13)],.015,9,k=4,paint=BR(),zone=0);knob(m,(0,.665,-.13),.030,irn(0xb83a2e,.3))
    for s in(1,-1):
        for a in(.3,2.4,4.5):T_(m,[(s*.340,.598,-.13),(s*.340+.062*math.sin(a),.450,-.13+.062*math.cos(a))],.0030,5,k=1,paint=irn(0x5a4a38),zone=None,ao=0)
        shell(m,[(.004,-.030),(.040,-.024),(.074,.004)],18,.005,1,TR(s*.340,.446,-.13),2)
        for i in range(3 if s>0 else 1):m.lathe([(.026,0),(.028,.004),(.026,.024),(.010,.028),(.010,.038),(0,.040)],12,irn(0x8a8a8e if s>0 else 0xd9a441,.3),M=TR(s*.340+.022*math.sin(i*2.1),.424,-.13+.022*math.cos(i*2.1)),zone=None,angle=30)
    m.loft([[V3(w*math.sin(a),y,w*math.cos(a)-.010) for a in[TAU*j/20 for j in range(20)]] for y,w in((0,.0),(0,.0))],BR()) if 0 else None;return fin(m)
# ------------------------------------------------------------------ the Counting Engine: two arms' worth of anger around a wall of numbers
def en_spine():
    m=Model('en_spine');barrel(m,[(.100,-.080),(.180,-.060),(.226,.020),(.262,.150),(.268,.270),(.230,.360),(.140,.410),(0,.420)],26,irn(0x34465a,.14),sq=.88);[barrel(m,[(r,y-.014),(r+.014,y-.010),(r+.014,y+.010),(r,y+.014)],26,BRS,sq=.88,caps=False) for r,y in((.232,.034),(.268,.300))];rivs(m,ringrow(20,.246,.034,.88)+ringrow(20,.282,.300,.88),.0095,0xe0c070)
    DG='0 7 3 9 1'.split()
    m.box((.300,.176,.040),BRS,.010,M=TR(0,.178,.214),zone=None)
    for r in range(3):
        for c in range(5):
            x,y=-.112+.056*c,.236-.056*r;m.lathe([(.022,-.024),(.024,-.020),(.024,.020),(.022,.024)],14,lambda co,n,t:C(0xf4ecd4)*(.80+.24*n.z),M=TR(x,y,.226)@RZ(math.pi/2),zone=None,angle=40)
            d=(r*7+c*3+2)%10;S={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'}[d]
            for q in S:X={'a':(0,.0125,1),'b':(.0070,.0062,0),'c':(.0070,-.0062,0),'d':(0,-.0125,1),'e':(-.0070,-.0062,0),'f':(-.0070,.0062,0),'g':(0,0,1)}[q];m.box((.0150 if X[2] else .0036,.0036 if X[2] else .0130,.0022),hexc(0xb83a2e if (r+c)%4==0 else 0x1e2630),.0004,segs=1,M=TR(x+X[0],y+X[1],.2502-.6*X[1]**2*30),zone=None,ao=0)
    B_(m,(0,.060,.196),.044,(1,1,.55),paint=lambda co,n,t:1.25,zone=3,ao=0);m.lathe([(.050,-.01),(.056,.010),(.046,.016)],18,BRS,M=FZ(0,.060,.200),zone=None,angle=30,caps=False)
    for x in(-.15,-.05,.05,.15):T_(m,[(x,.350,-.150),(x*1.15,.470,-.215),(x*1.2,.590-.30*abs(x),-.215)],.026,12,k=4,paint=irn(0xa87038,.3),zone=None);m.lathe([(.026,0),(.036,.004),(.038,.026),(.026,.030)],12,BRS,M=TR(x*1.2,.580-.30*abs(x),-.215),zone=None,angle=30)
    both(lambda s:(knob(m,(s*.240,.362,0),.088,irn(0x2a3644)),shell(m,[(.120,-.016),(.128,.012),(.100,.066),(.046,.096),(.004,.102)],20,.012,1.05,TR(s*.246,.366,0)@RZ(-s*.55),None,irn(0x34465a,.14)),shell(m,[(.120,-.020),(.134,-.012),(.134,.010),(.122,.014)],20,.008,1.05,TR(s*.246,.366,0)@RZ(-s*.55),None,BRS)));return fin(m)
def en_head():
    m=Model('en_head');barrel(m,[(.090,-.010),(.132,.010),(.150,.060),(.150,.160),(.120,.214),(.060,.236),(0,.240)],22,irn(0x34465a,.14),sq=1);barrel(m,[(.148,.040),(.164,.044),(.164,.062),(.148,.066)],22,BRS,sq=1,caps=False);m.loft([[V3((r)*math.sin(a),y,(r)*math.cos(a)) for a in[lerp(-1.1,1.1,j/12) for j in range(13)]]+[V3((r-.03)*math.sin(a),y,(r-.03)*math.cos(a)) for a in[lerp(1.1,-1.1,j/12) for j in range(13)]] for y,r in((.088,.156),(.160,.154))],hexc(0x0a0e14),zone=None,angle=30,ao=0)
    lens(m,(0,.124,.146),(0,0,1),.040,0x8a6a30,.45);both(lambda s:(lens(m,(s*.088,.124,.118),(s*.72,0,1),.021,0x8a6a30,.45),m.lathe([(.030,-.02),(.034,.010),(.012,.030),(.010,.080),(.018,.086),(0,.096)],12,BRS,M=TR(s*.132,.200,-.020)@RZ(-s*.5),zone=None,angle=35)));T_(m,[(0,.02,0),(0,-.07,0)],.090,16,k=1,paint=irn(0x2a3644),zone=None);return fin(m)
# ------------------------------------------------------------------ stone that got up: the golem
STN=lambda h=0x8a8a84:lambda co,n,t:C(h)*(.58+.62*(.5+.5*n.y))*(1+.16*noise(co,7)+.05*noise(co,34))
def rock(m,p,r,seed,col=0x8a8a84,R=None,n=26,moss=0):
    rnd=random.Random(seed);pts=[];i=0
    for i in range(n):z=1-2*(i+.5)/n;a=i*2.399963+rnd.random()*.7;q=math.sqrt(1-z*z);k=rnd.uniform(.84,1.10);pts.append(V3(q*math.cos(a)*r[0]*k,z*r[1]*k,q*math.sin(a)*r[2]*k))
    bm=bmesh.new();[bm.verts.new(v) for v in pts];o=bmesh.ops.convex_hull(bm,input=bm.verts);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.verts.index_update();V=[v.co.copy() for v in bm.verts];F=[tuple(v.index for v in f.verts) for f in bm.faces];bm.free();M=TR(*p)@(R or Matrix())
    st=STN(col);m.mesh([M@v for v in V],F,(lambda co,nn,t:lerp(st(co,nn,t),C(0x5a7a34)*(.6+.55*(.5+.5*nn.y)),sstep(.42,.62,nn.y+.35*noise(co,10))) if moss else st(co,nn,t)),angle=16,zone=None,bevel=min(r)*.07,segs=1)
def rune(m,p,d,S,k=.030,w=.0062,col=0x7ae8d8):
    M=Matrix.Translation(V3(*p))@V3(0,0,1).rotation_difference(V3(*d).normalized()).to_matrix().to_4x4()
    for a,b in S:T_(m,[M@V3(a[0]*k,a[1]*k,.002),M@V3(b[0]*k,b[1]*k,.002)],w,5,k=1,paint=lambda co,n,t:1.25,zone=3,ao=0,squash=.6)
RN=[((0,-1.2),(0,1.2)),((0,1.2),(.7,.5)),((0,.2),(.7,-.5)),((-.6,.9),(0,.3))];RN2=[((-.6,-1),(0,1.1)),((0,1.1),(.6,-1)),((-.3,0),(.3,0)),((0,-1.3),(0,-.6))]
def go_head():
    m=Model('go_head');rock(m,(0,.030,-.010),(.120,.090,.110),5,0x7a7a74);rock(m,(0,.170,.010),(.165,.150,.155),3,0x92928a,moss=1);rock(m,(0,.085,.075),(.130,.070,.090),7,0x84847c);rock(m,(0,.215,.120),(.150,.036,.050),11,0x7a7a74);both(lambda s:(B_(m,(s*.062,.168,.158),.024,(1.1,.72,.5),paint=lambda co,n,t:1.25,zone=3,ao=0),B_(m,(s*.062,.168,.146),.040,(1.1,.8,.4),paint=hexc(0x1a1c1e),zone=None,ao=0)));m.box((.130,.012,.03),hexc(0x1a1c1e),.003,M=TR(0,.104,.150)@RZ(.04),zone=None,ao=0);return fin(m)
def go_spine():
    m=Model('go_spine');rock(m,(0,.215,.0),(.265,.215,.200),21,0x8e8e86,moss=1,n=34);rock(m,(-.110,.330,.030),(.150,.110,.130),22,0x9a9a92,moss=1);rock(m,(.120,.315,-.040),(.150,.120,.140),23,0x84847c,moss=1);rock(m,(.030,.020,.020),(.180,.100,.150),24,0x7a7a74);rune(m,(-.010,.200,.202),(0,.10,1),RN,.062,.0095);both(lambda s:(rock(m,(s*.260,.385,0),(.140,.120,.130),30+int(s),0x92928a,moss=1),rune(m,(s*.262,.385,.128),(0,0,1),RN2,.030,.0058)))
    for i in range(3):a=2.2+i*.9;q=V3(.20*math.sin(a),.46+.01*i,.14*math.cos(a));m.mesh([q+V3(.030*math.sin(t),0,.030*math.cos(t)) for t in(0,2.1,4.2)]+[q+V3(.01,.09+.02*i,0)],[(0,1,3),(1,2,3),(2,0,3),(0,2,1)],irn(0x6ad0c4,.3),zone=None,angle=20)
    return fin(m)
def go_pelvis():m=Model('go_pelvis');rock(m,(0,.010,0),(.190,.100,.150),41,0x84847c);both(lambda s:rock(m,(s*.105,-.030,.010),(.095,.080,.095),42,0x7a7a74));return fin(m)
def go_arm():m=Model('go_arm');rock(m,(.012,-.130,0),(.098,.128,.096),51,0x8e8e86);return fin(m)
def go_fore():m=Model('go_fore');rock(m,(.010,-.120,.010),(.118,.140,.118),52,0x92928a,moss=0);rock(m,(.050,-.060,-.020),(.080,.080,.090),53,0x84847c,moss=1);rune(m,(.012,-.125,.128),(0,0,1),RN2,.036,.0068);return fin(m)
def go_hand():m=Model('go_hand');rock(m,(0,-.055,.010),(.110,.080,.104),54,0x84847c);[rock(m,(-.066+.044*i,-.105,.062),(.032,.046,.040),55+i,0x92928a,n=16) for i in range(4)];rock(m,(.082,-.050,.066),(.034,.044,.038),60,0x7a7a74,n=16);return fin(m)
def go_leg():m=Model('go_leg');rock(m,(.006,-.150,0),(.108,.150,.112),61,0x8e8e86);return fin(m)
def go_shin():m=Model('go_shin');rock(m,(.004,-.130,0),(.118,.140,.124),62,0x84847c);rock(m,(0,.010,.050),(.070,.060,.060),63,0x9a9a92,moss=1);return fin(m)
def go_foot():m=Model('go_foot');rock(m,(.006,-.034,.034),(.118,.050,.148),64,0x7a7a74);[rock(m,(-.056+.056*i,-.046,.158),(.036,.030,.036),65+i,0x92928a,n=14) for i in range(3)];return fin(m)
# ------------------------------------------------------------------ the man of straw, and what the risen still have on
STR=lambda co,n,t:lerp(C(0xa87c2c),C(0xf2d478),.5+.42*n.y+.28*math.sin(math.atan2(co.x,co.z)*23+co.y*40))
BUR=lambda co,n,t:C(0xc4a46c)*(.64+.50*(.5+.5*n.y))*(1-.10*((math.sin(co.y*330)>.3)!=(math.sin(math.atan2(co.x,co.z)*42)>.3)))
def straws(m,c,d,n,L,r,seed,sp=.55,up=0):
    rnd=random.Random(seed);d=V3(*d).normalized();c=V3(*c);u=d.orthogonal().normalized();v=d.cross(u)
    for i in range(n):a=i*2.4;q=math.sqrt((i+.5)/n);o=(u*math.cos(a)+v*math.sin(a));p=c+o*r*q;e=(d+o*sp*q*rnd.uniform(.6,1.3)).normalized();l=L*rnd.uniform(.65,1.15);T_(m,[p-d*.01,p+e*l*.55,p+e*l+V3(0,-.012 if not up else .0,0)],lambda t:.0062*(1-.7*t),5,k=2,paint=STR,zone=None,ao=.5)
def sa_head():
    m=Model('sa_head');df=lambda v,a:V3(v.x*(1+.030*math.sin(a*5+v.y*20)),v.y,v.z*(1+.03*math.cos(a*4+v.y*16)));m.lathe([(.056,.012),(.050,.030),(.120,.070),(.172,.140),(.184,.215),(.166,.300),(.110,.362),(.040,.392),(0,.396)],26,BUR,deform=df,zone=None,angle=60)
    both(lambda s:(m.lathe([(.030,-.004),(.033,.004),(.026,.011),(.020,.007),(0,.007)],16,irn(0x2a2a34 if s>0 else 0x7a3a2a,.3),M=TR(s*.066,.225,.172)@RY(s*.35)@RX(math.pi/2),zone=None,angle=40),[knob(m,(s*(.066+.0085*a),.225+.0085*b,.180),.0032,hexc(0xe8dcc0),seg=6) for a in(-1,1) for b in(-1,1)]))
    P=[(-.090,.128,.142),(-.050,.108,.166),(0,.100,.174),(.050,.108,.166),(.090,.132,.140)];T_(m,P,.0058,6,k=5,paint=hexc(0x3a2418),zone=None,ao=0)
    for q in spline([V3(*p) for p in P],2)[::1]:T_(m,[q+V3(0,.018,.002),q+V3(.002,-.018,.002)],.0042,5,k=1,paint=hexc(0x3a2418),zone=None,ao=0)
    m.box((.060,.052,.006),lambda co,n,t:C(0x8a5a6a)*(.75+.3*n.y),.002,M=TR(.112,.300,.112)@RY(.75)@RX(-.45)@RZ(.2),zone=None);T_(m,[(.060*math.sin(a),.034+.004*math.cos(a*3),.060*math.cos(a)) for a in[TAU*j/18 for j in range(19)]],.011,7,k=1,paint=lambda co,n,t:lerp(C(0x5a4026),C(0xb08a54),.5+.3*n.y),zone=None)
    straws(m,(0,.020,0),(0,-1,0),22,.085,.052,1,1.3);straws(m,(.150,.330,-.020),(.8,.7,-.1),7,.09,.022,2,.6,1);return fin(m)
def sa_spine():m=Model('sa_spine');barrel(m,[(.100,-.060),(.140,-.020),(.152,.060),(.170,.200),(.166,.310),(.110,.390),(.050,.430)],22,BUR,sq=.80);T_(m,[(-.30,.360,0),(.30,.360,0)],.020,8,k=1,paint=irn(0x6a4a2a),zone=None);straws(m,(0,.410,.02),(0,1,.2),16,.10,.055,3,1.2,1);straws(m,(-.06,.16,.130),(-.2,-.2,1),8,.08,.022,4,.8);m.box((.072,.060,.006),lambda co,n,t:C(0x5a6a8a)*(.75+.3*n.y),.002,M=TR(.050,.240,.142)@RZ(-.15),zone=None);return fin(m)
def sa_pelvis():m=Model('sa_pelvis');barrel(m,[(.050,-.075),(.120,-.050),(.146,.010),(.140,.080)],20,lambda co,n,t:lerp(.56,1.06,.5+.5*n.y),sq=.84,zone=1);T_(m,[(.150*math.sin(a),.078,.128*math.cos(a)) for a in[TAU*j/18 for j in range(19)]],.013,7,k=1,paint=lambda co,n,t:lerp(C(0x5a4026),C(0xb08a54),.5+.3*n.y),zone=None);return fin(m)
def sa_arm():m=Model('sa_arm');T_(m,[(0,.01,0),(0,-.13,.004),(0,-.255,0)],lambda u:lerp(.052,.044,u),10,paint=lambda co,n,t:lerp(.58,1.08,.5+.5*n.y),zone=0);return fin(m)
def sa_fore():m=Model('sa_fore');T_(m,[(0,.01,0),(0,-.10,.002),(0,-.180,0)],lambda u:lerp(.044,.052,u),10,paint=lambda co,n,t:lerp(.58,1.08,.5+.5*n.y),zone=0);T_(m,[(.050*math.sin(a),-.165,.050*math.cos(a)) for a in[TAU*j/12 for j in range(13)]],.009,6,k=1,paint=lambda co,n,t:lerp(C(0x5a4026),C(0xb08a54),.5+.3*n.y),zone=None);straws(m,(0,-.170,0),(0,-1,0),16,.080,.040,5,.5);return fin(m)
def sa_hand():m=Model('sa_hand');[T_(m,[(x*.4,.0,0),(x,-.045,.012),(x*1.5,-.095,.034),(x*1.4,-.120,.060)],lambda u:.0115*(1-.5*u),6,k=3,paint=irn(0x7a5630),zone=None) for x in(-.030,-.010,.012,.032)];T_(m,[(.010,-.01,.01),(.050,-.036,.036),(.052,-.060,.062)],lambda u:.0115*(1-.5*u),6,k=3,paint=irn(0x7a5630),zone=None);return fin(m)
def sa_leg():m=Model('sa_leg');T_(m,[(0,.01,0),(0,-.15,.004),(0,-.305,0)],lambda u:lerp(.070,.058,u),11,paint=lambda co,n,t:lerp(.56,1.06,.5+.5*n.y),zone=1);return fin(m)
def sa_shin():m=Model('sa_shin');T_(m,[(0,.01,0),(0,-.10,.004),(0,-.200,0)],lambda u:lerp(.058,.064,u),11,paint=lambda co,n,t:lerp(.56,1.06,.5+.5*n.y),zone=1);T_(m,[(.060*math.sin(a),-.186,.060*math.cos(a)) for a in[TAU*j/12 for j in range(13)]],.010,6,k=1,paint=lambda co,n,t:lerp(C(0x5a4026),C(0xb08a54),.5+.3*n.y),zone=None);straws(m,(0,-.190,0),(0,-1,0),18,.075,.048,6,.5);T_(m,[(0,-.15,0),(0,-.275,0)],.020,7,k=1,paint=irn(0x6a4a2a),zone=None);return fin(m)
def sa_foot():m=Model('sa_foot');T_(m,[(0,.01,0),(0,-.040,.010),(0,-.056,.060),(0,-.058,.110)],lambda u:.024*(1-.35*u),8,k=3,paint=irn(0x6a4a2a),zone=None);[T_(m,[(0,-.050,.050),(s*.040,-.058,.095)],lambda u:.014*(1-.5*u),6,k=1,paint=irn(0x6a4a2a),zone=None) for s in(1,-1)];return fin(m)
TORN=lambda a=.55,b=1.06:lambda co,n,t:lerp(a,b,.5+.5*n.y)*(1+.12*noise(co,30))
def tube_torn(m,L0,L1,r0,r1,z,seed,paint,seg=16,sq=1,dep=.05,th=.005,z0=0):
    rnd=random.Random(seed);H=[dep*rnd.random() for _ in range(seg)];ring=lambda y,r,k:[V3(r*math.sin(TAU*j/seg),y+H[j]*k,(r*math.cos(TAU*j/seg))*sq+z0) for j in range(seg)];R=[ring(lerp(L0,L1,u),lerp(r0,r1,u),u**3) for u in(0,.3,.65,.9,1)];m.loft(R,paint,caps=False,zone=z,angle=60);m.loft([[v-V3(v.x,0,v.z-z0).normalized()*th for v in r][::-1] for r in R],lambda co,n,t:.36,caps=False,zone=z,angle=60)
def rs_x_legs():m=Model('rs_x_legs');tube_torn(m,.02,-.300,.076,.066,1,4,TORN());return fin(m)
def rs_x_shins():m=Model('rs_x_shins');tube_torn(m,.010,-.150,.062,.062,1,9,TORN(),dep=.09);return fin(m)
def rs_x_hips():m=Model('rs_x_hips');m.loft([[V3(w*math.sin(q),y,d*math.cos(q)) for q in[TAU*j/20 for j in range(20)]] for y,w,d in((-.095,.050,.045),(-.045,.142,.104),(.030,.156,.112),(.092,.140,.104))],TORN(),zone=1,angle=60);T_(m,[(.144*math.sin(a),.088,.108*math.cos(a)) for a in[TAU*j/18 for j in range(19)]],.0125,7,k=1,paint=lambda co,n,t:lerp(C(0x3a2818),C(0x8a6438),.5+.4*n.y),zone=None);return fin(m)
def rs_x_shirt():
    m=Model('rs_x_shirt');rnd=random.Random(12);seg=22;H=[.075*rnd.random() for _ in range(seg)];W=[(-.06,.142,.106),(.02,.136,.100),(.12,.144,.106),(.23,.172,.120),(.33,.182,.114),(.385,.128,.086)];ring=lambda y,w,d,i,o=0:[V3((w-o)*math.sin(q),y+(H[j]*.9 if i==0 else 0)-(.055*max(0,math.cos(q)) if i==5 else 0),(d-o)*math.cos(q)-(.010 if y<.1 else 0)) for j,q in enumerate([TAU*j/seg for j in range(seg)])]
    R=[ring(y,w,d,i) for i,(y,w,d) in enumerate(W)];m.loft(R,TORN(),caps=False,zone=2,angle=60);m.loft([r[::-1] for r in[ring(y,w,d,i,.006) for i,(y,w,d) in enumerate(W)]],lambda co,n,t:.34,caps=False,zone=2,angle=60);B_(m,(.045,.180,.118),.030,(1,1.7,.35),paint=hexc(0x4a1a1e),zone=None,R=RZ(-.4),ao=0);both(lambda s:B_(m,(s*.198,.362,0),.060,(1,.95,.98),paint=TORN(),zone=2));return fin(m)
def rs_x_sleeve():m=Model('rs_x_sleeve');tube_torn(m,.025,-.190,.060,.058,2,17,TORN(),dep=.10);return fin(m)
