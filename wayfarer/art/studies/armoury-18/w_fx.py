# The pieces spells are made of. Zone 0 takes the spell's main colour, 1 its light one, 2 its dark one; the rest are painted.
from w_jewel import *
def zp(a=.75,b=1.35,ax=1,y0=-.1,y1=.1):return lambda co,n,t:lerp(a,b,.5+.5*n.y)
def zg_(a,b,y0,y1,ax=1):return lambda co,n,t:lerp(a,b,sstep(y0,y1,co[ax]))
F=flat
def fin(m,**k):return m.finish(reach=.03,strength=.35,**k)
def pl(m,O,h=.010,z=0,k=1.0,zone=0,bev=.003,M=None,inset=.90):plate(m,O,-h,h,lambda co,n,t:k*(1.10 if n.z>.5 else .80+.25*n.y),zone=zone,M=(M or Matrix())@TR(0,0,z),bevel=bev,inset=1)
def gem2(m,O,h=.020,zone=0,k=(1.35,.78),M=None):       # a flat shape with a raised ridge: two facets to each edge
    n=len(O);c=(sum(p[0] for p in O)/n,sum(p[1] for p in O)/n);V=[V3(x,y,0) for x,y in O]+[V3(c[0],c[1],h),V3(c[0],c[1],-h)];Fc=[(i,(i+1)%n,n) for i in range(n)]+[((i+1)%n,i,n+1) for i in range(n)]
    m.mesh(V,Fc,lambda co,nn,t:lerp(k[1],k[0],.5+.42*nn.y+.35*nn.x),zone=zone,M=M,angle=5,ao=0)
# ---- light
def fx_spark():m=Model('fx_spark');gem2(m,starpts(.10,4,.22),.022,0);gem2(m,starpts(.045,4,.40),.034,1);return fin(m)
def fx_star5():m=Model('fx_star5');gem2(m,starpts(.09,5,.46),.030,0);return fin(m)
def fx_star8():m=Model('fx_star8');gem2(m,starpts(.11,8,.42),.022,0);gem2(m,starpts(.05,8,.60),.032,1);return fin(m)
def fx_bolt():m=Model('fx_bolt');gem2(m,[(.02,.20),(-.05,.02),(-.005,.02),(-.06,-.20),(.06,-.02),(.012,-.02),(.07,.20)],.020,0);return fin(m)
def fx_flame():
    m=Model('fx_flame');R=[]
    for i in range(10):u=i/9;q=.045*(math.sin(math.pi*min(1,.14+u*.86))**.85)+.0004;R.append([V3(.020*math.sin(u*4.6)*u+q*math.sin(TAU*j/8)*(1+.12*math.sin(j*3)),.17*u,q*math.cos(TAU*j/8)*.8) for j in range(8)])
    m.loft(R,lambda co,n,t:lerp(1.45,.72,sstep(0,.16,co.y)),zone=0,angle=45,ao=0)
    R=[]
    for i in range(7):u=i/6;q=.026*(math.sin(math.pi*min(1,.18+u*.82))**.85)+.0004;R.append([V3(.012*math.sin(u*4)*u+q*math.sin(TAU*j/7),.012+.095*u,.026+q*math.cos(TAU*j/7)*.8) for j in range(7)])
    m.loft(R,F(1.25),zone=1,angle=50,ao=0);return fin(m)
def fx_ray():m=Model('fx_ray');m.lathe([(.0,0),(.030,.06),(.018,.60),(.0,1.0)],6,lambda co,n,t:lerp(1.5,.8,sstep(0,1,co.y)),zone=0,angle=20,ao=0);return fin(m)
def fx_sun():
    m=Model('fx_sun');m.lathe([(0,-.018),(.075,-.012),(.088,0),(.075,.012),(0,.018)],20,lambda co,n,t:1.1+.3*n.y,zone=1,M=RX(math.pi/2),angle=40)
    for i in range(12):gem2(m,[(-.020,.098),(.020,.098),(0,.190 if i%2 else .150)],.012,0,M=RZ(TAU*i/12))
    return fin(m)
def fx_halo():m=Model('fx_halo');m.lathe([(.20,-.010),(.225,0),(.20,.010),(.185,0)],36,lambda co,n,t:1.05+.35*n.y,zone=0,angle=60,caps=False);R=[(.185,0),(.20,-.010)];return fin(m)
def fx_ring():m=Model('fx_ring');m.lathe([(.86,0),(.93,.012),(1.0,0),(.93,-.012),(.86,0)],56,lambda co,n,t:1.0+.35*n.y,zone=0,angle=60,caps=False);return fin(m)
def fx_lantern():
    m=Model('fx_lantern');m.lathe([(0,0),(.050,0),(.046,.018),(.030,.022)],8,F(.9),zone=2,angle=20);m.lathe([(.034,.022),(.040,.050),(.034,.090)],8,lambda co,n,t:1.5,zone=1,angle=20,caps=False,ao=0);m.lathe([(.046,.088),(.052,.094),(.022,.124),(0,.128)],8,F(1.0),zone=2,angle=20)
    for i in range(4):a=TAU*i/4;m.tube([V3(.044*math.sin(a),.020,.044*math.cos(a)),V3(.044*math.sin(a),.090,.044*math.cos(a))],.0040,5,F(1),zone=2)
    m.tube([V3(.022*math.cos(q),.128+.026*math.sin(q),0) for q in[math.pi*j/8 for j in range(9)]],.0040,5,F(1),zone=2);return fin(m)
def fx_candle():m=Model('fx_candle');m.lathe([(0,0),(.022,0),(.021,.10),(0,.098)],10,zg_(.7,1.15,0,.1),zone=1,angle=40);m.lathe([(0,.10),(.014,.118),(.0,.160)],7,F(1.4),zone=0,angle=30,ao=0);return fin(m)
def fx_heart():
    m=Model('fx_heart');O=heartpts(.09,26);gem2(m,O,.040,0,k=(1.35,.75));return fin(m)
def fx_kite():
    m=Model('fx_kite');O=sm([(-.14,.16),(0,.20),(.14,.16),(.13,-.01),(0,-.20),(-.13,-.01)],3);pl(m,O,.012,k=.95);pl(m,[(x*.80,y*.80) for x,y in O],.016,k=1.15,zone=1);gem2(m,starpts(.070,4,.30),.030,0,M=TR(0,.02,.006));return fin(m)
def fx_bell():m=Model('fx_bell');m.lathe([(.0,.145),(.026,.140),(.045,.100),(.056,.040),(.082,.012),(.080,0),(.050,.004),(0,.05)],18,lambda co,n,t:.95+.4*n.y+.2*n.x,zone=0,angle=45);ball(m,.018,F(.9),zone=2,M=TR(0,.004,0),seg=9,rows=6);return fin(m)
def fx_pillar():m=Model('fx_pillar');m.lathe([(.46,0),(.42,.3),(.40,.8),(.39,1.3),(.40,1.8),(.42,2.3)],28,lambda co,n,t:lerp(.95,0,sstep(0,2.3,co.y)**.8),zone=0,angle=60,caps=False,ao=0);return fin(m)
def fx_moon():m=Model('fx_moon');O=[(.095*math.sin(q),.095*math.cos(q)) for q in[lerp(.75,TAU-.75,j/18)+1.57 for j in range(19)]]+[(.042+.070*math.sin(q),.070*math.cos(q)) for q in[lerp(TAU-.98,.98,j/14)+1.57 for j in range(15)]];pl(m,O,.014,k=1.1);return fin(m)
# ---- air and water
def fx_gust():
    m=Model('fx_gust');R=[]
    for i in range(15):
        u=i/14;a=lerp(-1.25,1.25,u);w=.034*math.sin(math.pi*u)**.7+.0006;r=.17;R.append([V3((r+w)*math.sin(a),.010*math.sin(u*3),(r+w)*math.cos(a)),V3(r*math.sin(a),.016+.010*math.sin(u*3),r*math.cos(a)),V3((r-w*.8)*math.sin(a),.010*math.sin(u*3),(r-w*.8)*math.cos(a)),V3(r*math.sin(a),-.010,r*math.cos(a))])
    m.loft(R,lambda co,n,t:1.0+.45*n.y,zone=0,angle=40,ao=0);return fin(m)
def fx_slash():       # a cut through the air: a crescent facing the eye, centred on the wrist it turned about
    m=Model('fx_slash')
    for r0,wd,zone,k,z,sp in((.42,.060,0,1.0,0,1.15),(.405,.026,1,1.25,.004,1.0)):
        R=[]
        for i in range(25):
            u=i/24;a=lerp(-sp,sp,u);w=wd*(math.sin(math.pi*u**.72)**.85)+.0004;R.append([V3((r0+w*.35)*math.sin(a),(r0+w*.35)*math.cos(a),z),V3((r0-w)*math.sin(a),(r0-w)*math.cos(a),z),V3((r0-w)*math.sin(a),(r0-w)*math.cos(a),z-.002),V3((r0+w*.35)*math.sin(a),(r0+w*.35)*math.cos(a),z-.002)])
        m.loft(R,lambda co,n,t,k=k:k,zone=zone,angle=50,ao=0)
    return fin(m)
def fx_swirl():
    m=Model('fx_swirl');n=44;R=[]
    for i in range(n+1):u=i/n;q=u*TAU*1.75;r=lerp(.05,.30,u**.8);w=.040*math.sin(math.pi*min(1,u*1.02))**.6+.001;y=.62*u;c=V3(r*math.sin(q),y,r*math.cos(q));o=V3(math.sin(q),0,math.cos(q));R.append([c+V3(0,w,0),c+o*.007,c-V3(0,w,0),c-o*.007])
    m.loft(R,lambda co,nn,t:lerp(.75,1.35,sstep(0,.6,co.y)),zone=0,angle=50,ao=0);return fin(m)
def fx_cloud():
    m=Model('fx_cloud')
    for x,y,z,r in((0,.05,0,.085),(-.08,.035,.02,.060),(.085,.035,-.01,.065),(.03,.045,.055,.055),(-.03,.06,-.045,.055)):ball(m,r,lambda co,n,t:lerp(.72,1.25,.5+.5*n.y),zone=0,M=TR(x,y,z),seg=12,rows=8)
    return fin(m)
def fx_puff():
    m=Model('fx_puff');B=[V3(*v).normalized() for v in((0,1,0),(.95,.25,.1),(-.85,.35,.35),(.25,.15,1),(-.2,.3,-1),(.55,.8,.5),(-.5,.8,-.35),(.7,.1,-.7),(-.6,-.1,.75),(-.9,-.15,-.4),(.2,-.7,.2))]
    def bump(v,a):
        d=v.normalized();k=max(max(0,d.dot(q))**10 for q in B);return v*(.86+.42*k)
    m.lathe([(.056*math.sin(math.pi*i/11),-.050*math.cos(math.pi*i/11)) for i in range(12)],18,lambda co,n,t:lerp(.72,1.28,.5+.5*n.y),zone=0,deform=bump,angle=75);return fin(m)
def fx_drop():m=Model('fx_drop');m.lathe([(0,-.040),(.026,-.030),(.036,-.006),(.026,.022),(.010,.052),(0,.074)],14,lambda co,n,t:(.85+.45*n.y) if not(n.x<-.1 and n.y>.25 and n.z>.3) else 1.9,zone=0,angle=60);return fin(m)
def fx_bubble():
    m=Model('fx_bubble');n=22;m.lathe([(.055*.90,-.004),(.055,0),(.055*.90,.004),(.055*.82,0)],n,F(1.05),zone=0,M=RX(math.pi/2),angle=60,caps=False);m.tube([V3(.038*math.sin(q),.038*math.cos(q),.010) for q in[lerp(-.95,-.15,j/6) for j in range(7)]],lambda u:.0065*math.sin(math.pi*(.12+.76*u)),6,F(1.5),zone=1,ao=0);m.lathe([(.055*math.sin(math.pi*i/8)*.86,-.055*math.cos(math.pi*i/8)*.20) for i in range(9)],n,F(.62),zone=0,M=RX(math.pi/2),angle=60,ao=0);return fin(m)
def fx_wave():
    m=Model('fx_wave');R=[]
    for i in range(17):x=(i/16*2-1)*.30;k=1-abs(i/16*2-1)**2.4;R.append([V3(x,0,-.07*k),V3(x,.11*k+.004,-.05*k),V3(x,.17*k+.006,.005),V3(x,.150*k+.004,.065*k),V3(x,.105*k+.002,.060*k),V3(x,.110*k,.020*k),V3(x,.05*k,.015*k),V3(x,0,.06*k)])
    m.loft(R,lambda co,n,t:lerp(.75,1.15,sstep(0,.16,co.y)),zone=0,angle=40);
    for i in range(5):x=-.16+.08*i;k=1-abs(x/.30)**2.4;ball(m,.020,F(1.3),zone=1,M=TR(x,.158*k,.045*k),seg=8,rows=5)
    return fin(m)
def fx_icicle():m=Model('fx_icicle');m.lathe([(0,0),(.034,.004),(.028,.08),(.014,.18),(0,.27)],6,lambda co,n,t:1.3 if t%2 else .82,zone=0,angle=15);return fin(m)
def fx_shard():m=Model('fx_shard');m.lathe([(0,-.09),(.030,-.045),(.036,.04),(0,.12)],6,lambda co,n,t:lerp(.72,1.4,.5+.4*n.x+.3*n.y),zone=0,angle=10);return fin(m)
# ---- growing things
def fx_leaf():
    m=Model('fx_leaf');n=8;R=[]
    for i in range(n):u=i/(n-1);w=.034*math.sin(math.pi*min(1,.06+u*.94)**.9)**.9+.0006;R.append([V3(-w,.30*w,.13*u-.06),V3(0,-.10*w,.13*u-.06),V3(w,.30*w,.13*u-.06),V3(0,-.10*w-.003,.13*u-.06)])
    m.loft(R,lambda co,nn,t:(1.25 if t==0 else 1.0) if nn.y>0 else .72,zone=0,angle=30,ao=0);m.tube([(0,.001,-.10),(0,.0025,-.05),(0,.002,.05)],lambda u:.0042*(1-u*.7),5,F(1.1),zone=1,ao=0);return fin(m)
def fx_oakleaf():m=Model('fx_oakleaf');O=[(0,-.10),(.016,-.055),(.050,-.052),(.034,-.020),(.066,.004),(.040,.026),(.050,.062),(.018,.062),(0,.100),(-.018,.062),(-.050,.062),(-.040,.026),(-.066,.004),(-.034,-.020),(-.050,-.052),(-.016,-.055)];gem2(m,O,.010,0,k=(1.30,.80));ln_z(m,[(0,-.13),(0,.075)],.0040,1,.0105);return fin(m)
def ln_z(m,P,w,zone,z=.006,k=1.1):m.tube([V3(x,y,z) for x,y in P],w,5,F(k),zone=zone,ao=0)
def fx_petal():
    m=Model('fx_petal');R=[]
    for i in range(7):u=i/6;w=.030*math.sin(math.pi*min(1,.10+u*.90)**.75)+.0006;R.append([V3(-w,.55*w,.075*u-.035),V3(0,0,.075*u-.035),V3(w,.55*w,.075*u-.035),V3(0,-.004,.075*u-.035)])
    m.loft(R,lambda co,nn,t:1.25 if nn.y>0 else .8,zone=0,angle=50,ao=0);return fin(m)
def fx_thorn():m=Model('fx_thorn');curvz(m,[(0,0,0),(.004,.06,0),(.020,.12,0),(.050,.165,0)],lambda u:.022*(1-u)**.8+.0008);return fin(m)
def curvz(m,P,r,zone=0,a=.72,b=1.3,k=6,seg=9,sq=1):P=spline(P,k);n=len(P);m.tube(P,r,seg,lambda co,nn,t:lerp(a,b,.5+.5*nn.y),squash=sq,zone=zone,angle=60)
def fx_vine():
    m=Model('fx_vine');P=[(0,0,0),(.05,.14,.02),(-.04,.32,.04),(.05,.52,.0),(-.01,.70,-.02),(.05,.82,.0),(.02,.86,.03)];curvz(m,P,lambda u:.024*(1-u*.78))
    Q=spline(P,6)
    for i,a in((6,.5),(13,3.4),(19,1.2),(25,4.2),(31,2.2)):
        M=Matrix.Translation(Q[i])@RY(a)@RX(-.5);R=[]
        for j in range(6):u=j/5;w=.032*math.sin(math.pi*min(1,.08+u*.92))**.8+.0006;R.append([V3(-w,.3*w,.11*u),V3(0,0,.11*u),V3(w,.3*w,.11*u),V3(0,-.003,.11*u)])
        m.loft(R,lambda co,nn,t:1.2 if nn.y>0 else .8,zone=1,M=M,angle=40,ao=0)
    return fin(m)
def fx_root():m=Model('fx_root');curvz(m,[(0,-.05,0),(.06,.16,.02),(.02,.36,-.03),(.12,.54,.0),(.22,.60,.04)],lambda u:.050*(1-u)**.75+.002,seg=8);curvz(m,[(.04,.24,.0),(-.05,.34,.05),(-.12,.36,.05)],lambda u:.022*(1-u)**.8+.001,seg=7);curvz(m,[(.03,.40,-.03),(-.03,.50,-.08),(-.02,.60,-.12)],lambda u:.018*(1-u)**.8+.001,seg=7);return fin(m)
def fx_bark():
    m=Model('fx_bark');O=[(-.065,-.105),(-.015,-.12),(.055,-.10),(.070,-.02),(.058,.06),(.066,.11),(.0,.12),(-.060,.105),(-.070,.03),(-.058,-.04)];n=len(O);m.loft([[V3(x*s,y*s,z-.6*x*x) for x,y in O] for z,s in((-.010,.98),(.004,1),(.016,.90))],lambda co,nn,t:.90+.35*math.sin(co.x*170+1.5*math.sin(co.y*30))*(nn.z>.3)+.15*nn.y,zone=0,angle=25);
    for x,a in((-.025,.06),(.020,-.05)):m.tube([V3(x+a*.2*math.sin(y*20),y,.0175-.6*x*x) for y in(-.09,-.03,.03,.09)],.0045,5,F(.8),zone=2,ao=0)
    return fin(m)
def fx_sprout():m=Model('fx_sprout');curvz(m,[(0,0,0),(.010,.08,0),(-.006,.15,.006)],lambda u:.011*(1-.4*u),zone=2,seg=7);[leafz(m,TR(-.006,.145,.006)@RY(a)@RX(-.55),.10,.030) for a in(.8,-2.2,3.6)];return fin(m)
def leafz(m,M,L,W_,zone=0,k=(1.25,.8)):
    R=[]
    for j in range(7):u=j/6;w=W_*math.sin(math.pi*min(1,.08+u*.92))**.8+.0005;R.append([V3(-w,.3*w,L*u),V3(0,-.05*w,L*u),V3(w,.3*w,L*u),V3(0,-.05*w-.003,L*u)])
    m.loft(R,lambda co,nn,t:k[0] if nn.y>0 else k[1],zone=zone,M=M,angle=40,ao=0)
def fx_tree():
    m=Model('fx_tree');curvz(m,[(0,-.02,0),(.02,.22,0),(-.02,.46,0),(.01,.62,0)],lambda u:.055*(1-.6*u),zone=2,seg=9)
    for P in([(0,.36,0),(.13,.48,.02),(.18,.60,.03)],[(-.01,.42,0),(-.13,.52,-.03),(-.17,.62,-.02)],[(0,.40,0),(.03,.50,.13),(.05,.60,.17)]):curvz(m,P,lambda u:.024*(1-.6*u),zone=2,seg=7)
    for x,y,z,r in((0,.76,0,.17),(.17,.66,.03,.12),(-.17,.68,-.02,.125),(.05,.67,.15,.115),(-.04,.70,-.14,.12)):m.lathe([(r*math.sin(math.pi*i/6),-r*.8*math.cos(math.pi*i/6)) for i in range(7)],10,lambda co,n,t:lerp(.72,1.3,.5+.5*n.y),zone=0,M=TR(x,y,z),deform=lambda v,a:v*(1+.14*noise(v,11)),angle=35)
    return fin(m)
def fx_mushroom():m=Model('fx_mushroom');m.lathe([(0,0),(.030,.0),(.020,.05),(.018,.10),(0,.10)],10,F(1.1),zone=1,angle=50);m.lathe(fold([(.0,.092),(.070,.088),(.085,.100),(.070,.140),(.035,.168),(0,.172)],2),16,lambda co,n,t:.85+.4*n.y,zone=0,angle=50);[ball(m,.013,F(1.35),zone=1,M=TR(.056*math.sin(a),y,.056*math.cos(a)),seg=7,rows=4) for a,y in((.4,.146),(2.2,.140),(4.1,.148),(5.4,.138))];return fin(m)
def fx_spore():m=Model('fx_spore');ball(m,.020,lambda co,n,t:1+.3*n.y,zone=0,seg=8,rows=5);[m.tube([V3(*(V3(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e))*.018)),V3(*(V3(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e))*.046))],lambda u:.0034*(1-.5*u),4,F(1.2),zone=1,ao=0) for i in range(12) for a,e in((i*2.4,math.asin(1-2*(i+.5)/12)),)];return fin(m)
def fx_flower():
    m=Model('fx_flower')
    for j in range(6):leafz(m,RX(math.pi/2-.0)@RY(TAU*j/6)@RX(-.35),.075,.024)
    ball(m,.020,F(1.2),zone=1,M=TR(0,0,.012),seg=10,rows=6);return fin(m)
def fx_feather():
    m=Model('fx_feather');n=12;R=[]
    for i in range(n+1):u=i/n;w=.030*(sstep(0,.22,u)*(1-sstep(.70,1.03,u))+.02)*(1-.14*(i%3==1));b=.020*math.sin(u*1.6);R.append([V3(-w+b,.0025+.25*w,.20*u-.08),V3(b,0,.20*u-.08),V3(w*.8+b,.0025+.25*w,.20*u-.08),V3(b,-.0025,.20*u-.08)])
    m.loft(R,lambda co,nn,t:(1.25 if t==0 else 1.0) if nn.y>0 else .78,zone=0,angle=40,ao=0);m.tube([V3(.020*math.sin(u*1.6),.0030,.20*u-.08) for u in[lerp(-.22,.92,i/8) for i in range(9)]],lambda u:.0034*(1.2-u),5,F(1.1),zone=1,ao=0);return fin(m)
def fx_wing():
    m=Model('fx_wing')
    for r,(n,L0,L1,y,zone,k) in enumerate(((8,.62,.20,0,0,.95),(7,.42,.14,.02,0,1.12),(6,.24,.10,.04,1,1.15))):
        for i in range(n):
            u=i/(n-1);a=lerp(1.45,-.15,u);L=lerp(L0,L1,u**.8);X=lerp(.42,.03,u);Y=lerp(.30,.02,u)*1.0+.05*math.sin(u*3);M=TR(X*.62,Y,.010*r)@RZ(-a*0+lerp(-.55,-2.4,u)+0)@RX(-math.pi/2);R=[]
            for j in range(6):v=j/5;w=.045*(1-.35*r*.5)*(sstep(-.05,.25,v)*(1-sstep(.72,1.05,v))+.05);R.append([V3(-w,.10*w,L*v),V3(0,-.004,L*v),V3(w,.10*w,L*v),V3(0,-.010,L*v)])
            m.loft(R,lambda co,nn,t,k=k:k*(1.12 if t%2 else .95),zone=zone,M=M,angle=30,ao=.3)
    curvz(m,[(.02,.02,0),(.14,.16,0),(.28,.24,0)],lambda u:.030*(1-.5*u),zone=1,seg=8);return fin(m)
def fx_paw():
    m=Model('fx_paw');P=[sm([(0,.010),(.040,-.020),(.044,-.064),(0,-.070),(-.044,-.064),(-.040,-.020)],2)]+[dsc(.0195,x,y,10) for x,y in((-.058,.012),(-.022,.050),(.022,.050),(.058,.012))]
    for O in P:gem2(m,O,.014,0,k=(1.3,.85))
    return fin(m)
def fx_claw():
    m=Model('fx_claw')
    for i,(x,l) in enumerate(((-.075,.24),(0,.30),(.075,.24))):gem2(m,[(x-.004,l/2),(x+.016,l*.18),(x+.006,-l*.25),(x-.030,-l/2),(x-.018,-l*.2),(x-.014,l*.18)],.014,0)
    return fin(m)
def fx_butterfly():
    m=Model('fx_butterfly')
    for s in(-1,1):
        for O,z in((sm([(0,.006),(s*.030,.050),(s*.070,.052),(s*.072,.014),(s*.030,-.004)],2),0),(sm([(0,-.004),(s*.040,-.010),(s*.050,-.040),(s*.022,-.054),(s*.004,-.020)],2),1)):gem2(m,O,.004,z,k=(1.25,.95))
        P_z(m,dsc(.010,s*.050,.034,10),.006,2)
    m.tube([(0,.030,0),(0,-.030,0)],.0055,6,F(.8),zone=2);return fin(m)
def P_z(m,O,z,zone,k=1.0,h=.0014):plate(m,O,z,z+h,F(k),zone=zone,bevel=0,ao=0)
def fx_bee():
    m=Model('fx_bee');ball(m,1,lambda co,n,t:1.1 if int((co.z+.05)/.016)%2 else .22,zone=0,M=Matrix.Diagonal((.024,.022,.036,1)),seg=12,rows=9);ball(m,.017,F(.25),zone=0,M=TR(0,.004,.040),seg=9,rows=6)
    for s in(-1,1):ball(m,1,F(1.4),zone=1,M=TR(s*.028,.026,-.002)@RZ(s*.55)@Matrix.Diagonal((.026,.003,.015,1)),seg=9,rows=5,)
    m.lathe([(.006,0),(0,.020)],5,F(.2),zone=0,M=TR(0,0,-.034)@RX(-math.pi/2),angle=30);return fin(m)
# ---- stone and metal
def fx_pebble():m=Model('fx_pebble');m.lathe([(.042*math.sin(math.pi*i/5),-.034*math.cos(math.pi*i/5)) for i in range(6)],7,lambda co,n,t:.95+.42*n.y+.12*n.x,zone=0,deform=lambda v,a:v*(1+.22*noise(v,30)),angle=15);return fin(m)
def fx_rock():m=Model('fx_rock');m.lathe([(.13*math.sin(math.pi*i/6),-.11*math.cos(math.pi*i/6)) for i in range(7)],9,lambda co,n,t:.92+.42*n.y+.14*n.x,zone=0,deform=lambda v,a:v*(1+.24*noise(v,10)),angle=15);return fin(m)
def fx_spike():
    m=Model('fx_spike')
    for x,z,h,r,t in((0,0,.60,.085,0),(.085,.03,.36,.055,.25),(-.08,-.02,.42,.060,-.22),(.01,-.08,.30,.050,0),(-.02,.085,.28,.05,.05)):m.lathe([(r,-.04),(r*.8,h*.4),(r*.35,h*.8),(0,h)],6,lambda co,n,q:.88+.30*n.y+.28*n.x,zone=0,M=TR(x,0,z)@RZ(-t),angle=12)
    return fin(m)
def fx_plate():
    m=Model('fx_plate');O=[(-.070,-.09),(0,-.115),(.070,-.09),(.082,0),(.070,.09),(0,.105),(-.070,.09),(-.082,0)];m.loft([[V3(x*s,y*s,z-.8*x*x) for x,y in O] for z,s in((-.008,.98),(.004,1),(.014,.90),(.016,.5),(.0165,.05))],lambda co,nn,t:1.0+.30*nn.y+.25*nn.x,zone=0,angle=25)
    for x,y in((-.052,-.066),(.052,-.066),(-.052,.066),(.052,.066)):stud(m,TR(x,y,.0135-.8*x*x)@RX(math.pi/2),.0085,1,F(1.2),seg=7)
    return fin(m)
def fx_hex():
    m=Model('fx_hex');O=[(.10*math.sin(TAU*i/6),.10*math.cos(TAU*i/6)) for i in range(6)];m.loft([[V3(x*s,y*s,z) for x,y in O] for z,s in((0,1),(.012,.98),(.016,.80),(.008,.72))],lambda co,nn,t:1.05+.35*nn.y+.2*nn.x,zone=0,angle=15);P_z(m,[(x*.72,y*.72) for x,y in O],.0085,1,.75);return fin(m)
def fx_scale():m=Model('fx_scale');O=sm([(-.062,.062),(0,.074),(.062,.062),(.066,-.004),(0,-.092),(-.066,-.004)],2);gem2(m,O,.024,0,k=(1.35,.72));return fin(m)
def fx_weight():
    m=Model('fx_weight');m.lathe([(0,0),(.078,0),(.084,.008),(.062,.110),(.050,.120),(0,.120)],10,lambda co,n,t:.85+.35*n.y+.2*n.x,zone=0,angle=25);m.tube([V3(.030*math.cos(q),.118+.036*math.sin(q),0) for q in[math.pi*j/10 for j in range(11)]],.0095,7,F(1.05),zone=0);return fin(m)
def fx_nugget():m=Model('fx_nugget');m.lathe([(.034*math.sin(math.pi*i/5),-.028*math.cos(math.pi*i/5)) for i in range(6)],7,lambda co,n,t:1.0+.45*n.y,zone=0,deform=lambda v,a:v*(1+.3*noise(v,40)),angle=20);return fin(m)
def fx_crack():
    m=Model('fx_crack')
    for i in range(7):
        a=TAU*i/7+.2;L=.55+.18*((i*3)%4)/3;P=[V3(0,.006,0)]+[V3((L*u)*math.sin(a+.16*(-1)**k),.006,(L*u)*math.cos(a+.16*(-1)**k)) for k,u in enumerate((.25,.5,.75,1))]
        m.tube(P,lambda u:.030*(1-u)+.003,4,F(1.15),zone=0,squash=.4,angle=30,ao=0)
    return fin(m)
# ---- the dead
def fx_skull():
    m=Model('fx_skull');B_=lambda co,n,t:lerp(.72,1.25,.5+.5*n.y);ball(m,1,B_,zone=0,M=TR(0,.03,-.004)@Matrix.Diagonal((.066,.068,.072,1)),seg=18,rows=11);m.box((.072,.046,.050),B_,.010,M=TR(0,-.030,.026),zone=0)
    for s in(-1,1):ball(m,1,F(.14),zone=2,M=TR(s*.027,.016,.056)@Matrix.Diagonal((.019,.021,.016,1)),seg=10,rows=6,);ball(m,.0072,F(1.6),zone=1,M=TR(s*.027,.016,.069),seg=7,rows=5)
    gem2(m,[(0,-.006),(.009,-.024),(-.009,-.024)],.004,2,k=(.2,.2),M=TR(0,0,.066));[m.box((.0024,.020,.004),F(.2),0,M=TR(x,-.040,.0515),zone=2) for x in(-.020,-.007,.007,.020)];return fin(m)
def fx_bone():
    m=Model('fx_bone');P=lambda co,n,t:lerp(.75,1.25,.5+.5*n.y);m.tube([V3(0,y,0) for y in(-.075,-.05,0,.05,.075)],lambda u:.013+.007*(2*u-1)**4,9,P,zone=0,angle=60);[ball(m,.021,P,zone=0,M=TR(s*.015,e*.082,0),seg=9,rows=6) for s in(-1,1) for e in(-1,1)];return fin(m)
def fx_ribs():
    m=Model('fx_ribs');P=lambda co,n,t:lerp(.72,1.25,.5+.5*n.y)
    for i in range(4):
        y=.10-.062*i;w=.13-.012*i
        for s in(-1,1):m.tube([V3(s*w*math.sin(q),y-.02*math.sin(q),.10*math.cos(q)-.01) for q in[lerp(.12,2.6,j/9) for j in range(10)]],lambda u:.012*(1-.35*u),7,P,zone=0,angle=60)
    m.tube([(0,.14,.085),(0,-.10,.080)],.014,7,P,zone=0);return fin(m)
def fx_bonehand():
    m=Model('fx_bonehand');P=lambda co,n,t:lerp(.75,1.25,.5+.5*n.y);m.tube([(-.016,-.22,0),(-.013,-.06,0)],.013,8,P,zone=0);m.tube([(.016,-.22,0),(.013,-.06,0)],.011,8,P,zone=0);ball(m,1,P,zone=0,M=TR(0,-.025,0)@Matrix.Diagonal((.044,.040,.020,1)),seg=10,rows=7)
    for x,l,a in((-.040,.105,.30),(-.015,.130,.08),(.012,.128,-.08),(.038,.105,-.28)):P1=V3(x,.004,0);d=V3(-math.sin(a),math.cos(a),.0);Q=[P1,P1+d*l*.45+V3(0,0,.004),P1+d*l*.75+V3(0,0,.020),P1+d*l*.90+V3(0,0,.046)];m.tube(Q,lambda u:.0095*(1-.45*u),7,P,zone=0,angle=60);[ball(m,.0105*(1-.15*i),P,zone=0,M=Matrix.Translation(q),seg=7,rows=5) for i,q in enumerate(Q[:3])]
    m.tube([(-.040,-.030,0),(-.082,.012,.014),(-.080,.050,.040)],lambda u:.010*(1-.45*u),7,P,zone=0);return fin(m)
def fx_tomb():
    m=Model('fx_tomb');O=[(-.13,0),(.13,0),(.13,.24)]+[(.13*math.cos(q),.24+.10*math.sin(q)) for q in[math.pi*j/8 for j in range(1,8)]]+[(-.13,.24)];plate(m,O,-.035,.035,lambda co,n,t:.9+.3*n.y+.15*n.x,zone=0,bevel=.008);gem2(m,starpts(.075,4,.30),.010,1,M=TR(0,.20,.034),k=(1.25,.9));m.box((.32,.04,.12),lambda co,n,t:.85+.3*n.y,.008,M=TR(0,.01,0),zone=0);return fin(m)
def fx_wisp():
    m=Model('fx_wisp');n=14;R=[]
    for i in range(12):u=i/11;r=.070*(math.sin(math.pi*min(1,.20+(1-u)*.72))**.8)*(1 if u<.35 else lerp(1,.12,sstep(.35,1,u)));c=V3(.055*math.sin(u*5)*u,.10-.30*u,-.02*u);R.append([c+V3(r*math.sin(TAU*j/n),0,r*math.cos(TAU*j/n))*(1+.10*math.sin(3*TAU*j/n)*u*2) for j in range(n)])
    top=[V3(0,.14,0)+(p-V3(0,.10,0))*.35 for p in R[0]];m.loft([top]+R,lambda co,nn,t:lerp(.70,1.35,sstep(-.18,.10,co.y)),zone=0,angle=70,ao=0)
    for s in(-1,1):ball(m,1,F(.18),zone=2,M=TR(s*.026,.082,.062)@Matrix.Diagonal((.012,.018,.012,1)),seg=8,rows=6)
    ball(m,1,F(.18),zone=2,M=TR(0,.044,.066)@Matrix.Diagonal((.012,.016,.010,1)),seg=8,rows=6);return fin(m)
def fx_scythe():
    m=Model('fx_scythe');m.tube(spline([(0,-.55,0),(.03,-.10,0),(-.02,.40,0)],5),.016,8,lambda co,n,t:.9+.2*n.y,zone=2,angle=60);O=[(-.02,.42),(-.02,.36),(.12,.36),(.30,.26),(.42,.08),(.34,.30),(.18,.44)];gem2(m,O,.014,0,k=(1.4,.85));return fin(m)
# ---- chains and bindings
def fx_link():m=Model('fx_link');n=20;m.tube([V3((.026 if abs(math.sin(q))<.0 else .026)*math.sin(q),.050*math.cos(q),0) for q in[TAU*j/n for j in range(n+1)]],.0125,8,lambda co,nn,t:.9+.35*nn.y+.2*nn.x,zone=0,angle=60);return fin(m)
def fx_shackle():
    m=Model('fx_shackle');m.lathe([(.075,-.030),(.090,-.026),(.090,.026),(.075,.030)],20,lambda co,n,t:.9+.35*n.y+.2*n.x,zone=0,angle=35,caps=False);m.box((.046,.050,.036),lambda co,n,t:.95+.3*n.y,.006,M=TR(0,0,.092),zone=0);gem2(m,starpts(.018,4,.4),.004,1,M=TR(0,0,.112));return fin(m)
def fx_key():m=Model('fx_key');m.tube([V3(.045*math.sin(q),.115+.045*math.cos(q),0) for q in[TAU*j/20 for j in range(21)]],.0125,8,lambda co,n,t:1+.3*n.y,zone=0,angle=60);m.tube([(0,.070,0),(0,-.15,0)],.0125,8,lambda co,n,t:1+.3*n.x,zone=0);[m.box((.050,.018,.016),lambda co,n,t:1+.3*n.y,.003,M=TR(.030,y,0),zone=0) for y in(-.135,-.095)];gem2(m,starpts(.024,4,.4),.006,1,M=TR(0,.115,0));return fin(m)
def fx_lock():m=Model('fx_lock');m.box((.14,.12,.050),lambda co,n,t:.95+.3*n.y+.1*n.x,.012,M=TR(0,0,0),zone=0);m.tube([V3(.044*math.cos(q),.060+.062*math.sin(q)+(.012 if math.sin(q)>0 else 0),0) for q in[lerp(-.25,math.pi+.25,j/12) for j in range(13)]],.012,8,lambda co,n,t:1+.3*n.y,zone=1);P_z(m,sm([(0,.030),(.016,.012),(.007,-.004),(.012,-.034),(-.012,-.034),(-.007,-.004),(-.016,.012)],2),.0252,2,.35);return fin(m)
def spec(name,parts):
    m=Model(name)
    for O,h,z in parts:gem2(m,O,h,z,k=(1.4,.80))
    return fin(m)
def fx_sword():return spec('fx_sword',(([(-.035,-.18),(.035,-.18),(.030,.40),(0,.52),(-.030,.40)],.016,0),([(-.12,-.185),(0,-.215),(.12,-.185),(.12,-.165),(0,-.150),(-.12,-.165)],.024,1),([(-.014,-.21),(.014,-.21),(.014,-.36),(-.014,-.36)],.012,1),(starpts(.030,4,.7),.0,1)[:0] or (dsc(.026,0,-.375,10),.020,1)))
def fx_dagger():return spec('fx_dagger',(([(-.030,-.06),(.030,-.06),(.034,.10),(0,.26),(-.034,.10)],.014,0),([(-.070,-.075),(.070,-.075),(.070,-.050),(-.070,-.050)],.018,1),([(-.012,-.07),(.012,-.07),(.012,-.19),(-.012,-.19)],.011,1)))
def fx_axe():return spec('fx_axe',(([(-.014,-.42),(.014,-.42),(.014,.32),(-.014,.32)],.014,1),([(.010,.12),(.13,.02),(.20,.16),(.13,.32),(.010,.24)],.020,0),([(-.010,.13),(-.09,.18),(-.010,.23)],.016,0)))
def fx_mace():return spec('fx_mace',(([(-.014,-.40),(.014,-.40),(.014,.12),(-.014,.12)],.014,1),([(.10*k*math.sin(TAU*i/16),.20+.10*k*math.cos(TAU*i/16)) for i,k in enumerate([1.25 if j%2==0 else .82 for j in range(16)])],.080,0)))
def fx_spear():return spec('fx_spear',(([(-.012,-.62),(.012,-.62),(.012,.40),(-.012,.40)],.012,1),([(-.045,.42),(0,.38),(.045,.42),(.032,.54),(0,.72),(-.032,.54)],.018,0)))
def fx_maul():return spec('fx_maul',(([(-.016,-.46),(.016,-.46),(.016,.20),(-.016,.20)],.016,1),([(-.17,.17),(.17,.17),(.18,.24),(.17,.36),(-.17,.36),(-.18,.24)],.075,0)))
def fx_chest():
    m=Model('fx_chest');O=sm([(-.13,.16),(-.05,.13),(0,.10),(.05,.13),(.13,.16),(.15,.04),(.10,-.14),(0,-.17),(-.10,-.14),(-.15,.04)],2);gem2(m,O,.060,0,k=(1.3,.78));gem2(m,starpts(.040,4,.4),.014,1,M=TR(0,.0,.050));return fin(m)
# ---- the mind and the stars
def fx_eye():
    m=Model('fx_eye');O=sm([(-.16,0),(-.085,.066),(0,.086),(.085,.066),(.16,0),(.085,-.066),(0,-.086),(-.085,-.066)],3);plate(m,O,-.010,.006,lambda co,n,t:1.25 if n.z>.3 else .8,zone=1,bevel=.003);m.lathe([(.058,0),(.054,.012),(0,.020)],22,lambda co,n,t:lerp(1.25,.8,sstep(.02,.055,math.hypot(co.x,co.y))),zone=0,M=TR(0,0,.004)@RX(math.pi/2),angle=60);m.lathe([(.025,.0),(.022,.006),(0,.008)],16,F(.12),zone=2,M=TR(0,0,.022)@RX(math.pi/2),angle=60);ball(m,.0095,F(1.9),zone=1,M=TR(-.018,.022,.028),seg=8,rows=5);m.tube([V3(x,y,.004) for x,y in O+[O[0]]],.0070,6,F(.85),zone=0,ao=0);return fin(m)
def fx_mask():
    m=Model('fx_mask');O=sm([(-.09,.10),(0,.12),(.09,.10),(.095,-.01),(.05,-.10),(0,-.13),(-.05,-.10),(-.095,-.01)],3);gem2(m,O,.036,0,k=(1.3,.82))
    for s in(-1,1):P_z(m,sm([(s*.020,.030),(s*.048,.048),(s*.072,.026),(s*.046,.016)],2),.026,2,.15)
    P_z(m,sm([(-.040,-.052),(0,-.064),(.040,-.052),(.030,-.076),(0,-.086),(-.030,-.076)],2),.022,2,.15);return fin(m)
def fx_spiral():
    m=Model('fx_spiral');m.tube([V3((.012+.090*u)*math.sin(u*TAU*2.4),(.012+.090*u)*math.cos(u*TAU*2.4),0) for u in[j/48 for j in range(49)]],lambda u:.0115*(1-.45*abs(2*u-1)),7,lambda co,n,t:1+.35*n.y,zone=0,angle=60,ao=0);return fin(m)
def fx_note():m=Model('fx_note');ball(m,1,lambda co,n,t:1+.3*n.y,zone=0,M=TR(-.026,-.060,0)@RZ(.35)@Matrix.Diagonal((.034,.025,.018,1)),seg=12,rows=7);m.tube([(.004,-.052,0),(.004,.090,0)],.0070,6,F(1),zone=0);gem2(m,[(.0,.092),(.050,.060),(.056,.012),(.034,.040),(.0,.056)],.008,0);return fin(m)
def fx_hand():
    m=Model('fx_hand');P=lambda co,n,t:lerp(.8,1.3,.5+.4*n.y+.2*n.z);ball(m,1,P,zone=0,M=TR(0,-.02,0)@Matrix.Diagonal((.062,.070,.026,1)),seg=14,rows=9)
    for x,l,a in((-.046,.095,.22),(-.016,.120,.06),(.016,.116,-.06),(.044,.092,-.20)):m.tube([V3(x,.02,0),V3(x-math.sin(a)*l*.5,.02+l*.55,.004),V3(x-math.sin(a)*l,.02+l,.012)],lambda u:.0165*(1-.32*u),8,P,zone=0,angle=60);ball(m,.0115,P,zone=0,M=TR(x-math.sin(a)*l,.02+l,.012),seg=8,rows=5)
    m.tube([V3(-.050,-.040,.004),V3(-.092,-.004,.012),V3(-.100,.036,.022)],lambda u:.0175*(1-.30*u),8,P,zone=0,angle=60);return fin(m)
def fx_foot():m=Model('fx_foot');gem2(m,sm([(-.004,.050),(.030,.040),(.028,-.004),(.018,-.044),(.022,-.090),(-.006,-.100),(-.024,-.080),(-.016,-.040),(-.030,.010),(-.028,.042)],2),.010,0,k=(1.25,.9));return fin(m)
def fx_book():
    m=Model('fx_book')
    for s in(-1,1):m.loft([[V3(s*x,.012+.030*math.sin(math.pi*min(1,x/.13))*(1 if k else .9)-.004*k,z) for x in[.13*i/8 for i in range(9)]]+[V3(s*x,-.004,z) for x in(.13,.0)] for z,k in((-.085,0),(-.082,1),(.082,1),(.085,0))],lambda co,n,t:1.25 if n.y>.3 else .85,zone=1,angle=40);m.box((.14,.008,.185),F(.9),.002,M=TR(s*.070,-.008,0),zone=0)
    for s in(-1,1):[m.tube([V3(s*x,.0135+.030*math.sin(math.pi*min(1,x/.13)),z) for x in(.026,.05,.08,.106)],.0018,4,F(.35),zone=2,ao=0) for z in(-.05,-.025,0,.025,.05)]
    return fin(m)
def fx_mirror():
    m=Model('fx_mirror');E=lambda k:[(.10*k*math.sin(TAU*i/24),.15*k*math.cos(TAU*i/24)) for i in range(24)];m.loft([[V3(x,y,z) for x,y in E(k)] for k,z in((1,-.008),(1.05,.0),(1,.010),(.86,.008))],lambda co,n,t:.95+.35*n.y+.2*n.x,zone=0,angle=40);P_z(m,E(.88),.0065,1,1.25);[gem2(m,[(x-.03,y-.05),(x-.012,y-.05),(x+.03,y+.05),(x+.012,y+.05)],.001,1,k=(1.9,1.9),M=TR(0,0,.0085)) for x,y in((-.02,.01),(.02,-.01))];m.tube([(0,-.155,0),(0,-.25,0)],.012,8,F(1),zone=0);return fin(m)
def fx_hourglass():
    m=Model('fx_hourglass');[m.lathe([(0,y),(.062,y),(.066,y+.008*s),(.060,y+.016*s),(0,y+.016*s)],14,F(1),zone=0,angle=35) for y,s in((-.125,1),(.125,-1))];m.lathe([(.046,-.108),(.044,-.060),(.010,-.004),(.010,.004),(.044,.060),(.046,.108)],14,F(1.2),zone=1,angle=60,caps=False);m.lathe([(0,-.106),(.040,-.104),(.026,-.070),(0,-.045)],12,F(.95),zone=0,angle=60);[m.tube([V3(.055*math.sin(a),-.115,.055*math.cos(a)),V3(.055*math.sin(a),.115,.055*math.cos(a))],.006,6,F(.9),zone=0) for a in(.5,2.6,4.7)];return fin(m)
def fx_compass():m=Model('fx_compass');m.lathe([(.150,-.006),(.165,0),(.150,.006),(.140,0)],32,lambda co,n,t:1+.3*n.y,zone=0,M=RX(math.pi/2),angle=60,caps=False);gem2(m,starpts(.135,4,.20),.016,1);gem2(m,[(x*.75,y*.75) for x,y in[(p[0]*math.cos(.785)-p[1]*math.sin(.785),p[0]*math.sin(.785)+p[1]*math.cos(.785)) for p in starpts(.12,4,.22)]],.010,0);return fin(m)
def fx_arrow():m=Model('fx_arrow');gem2(m,[(0,.14),(.075,.045),(.030,.045),(.030,-.12),(-.030,-.12),(-.030,.045),(-.075,.045)],.018,0);return fin(m)
def fx_coin():m=Model('fx_coin');m.lathe([(0,-.007),(.050,-.007),(.054,0),(.050,.007),(.040,.007),(.038,.004),(0,.004)],20,lambda co,n,t:1+.35*n.y,zone=0,M=RX(math.pi/2),angle=30);gem2(m,starpts(.024,5,.48),.005,1,M=TR(0,0,.0045));return fin(m)
def fx_fish():
    m=Model('fx_fish');gem2(m,sm([(.10,.0),(.05,.040),(-.01,.044),(-.07,.010),(-.07,-.010),(-.01,-.044),(.05,-.040)],3),.026,0);gem2(m,[(-.06,0),(-.125,.050),(-.105,0),(-.125,-.050)],.010,1);gem2(m,[(.02,.040),(-.01,.072),(-.03,.036)],.006,1);ball(m,.0075,F(.15),zone=2,M=TR(.062,.010,.018),seg=8,rows=5);return fin(m)
def fx_net():
    m=Model('fx_net')
    for i in range(8):a=TAU*i/8;m.tube([V3(0,.0,0),V3(.18*math.sin(a),-.02,.18*math.cos(a)),V3(.34*math.sin(a),-.08,.34*math.cos(a))],.0065,5,F(1.05),zone=0,ao=0)
    for r,y in((.10,-.008),(.20,-.028),(.32,-.072)):m.tube([V3(r*(1-.08*(j%2))*math.sin(TAU*j/16),y,r*(1-.08*(j%2))*math.cos(TAU*j/16)) for j in range(17)],.0055,5,F(1.05),zone=0,ao=0)
    return fin(m)
def fx_horn():m=Model('fx_horn');curvz(m,[(0,0,0),(.05,.10,0),(.05,.22,.02),(-.01,.32,.04)],lambda u:.034*(1-u)**.7+.0015,seg=10);return fin(m)
def fx_fang():m=Model('fx_fang');curvz(m,[(0,.09,0),(.012,.02,0),(.004,-.05,.010),(-.020,-.10,.02)],lambda u:.026*(1-u)**.65+.0008,seg=9);return fin(m)
# ---- sigils: a circle on the ground for each school
def sigil(sch):
    a,b,E,c,h=SC[sch];m=Model(f'fx_sig_{sch}');UPm=RX(-math.pi/2)
    for r,w in((.98,.016),(.90,.008),(.62,.010)):m.lathe([(r-w,0),(r,.010),(r+w,0),(r,-.004),(r-w,0)],64,F(1.15),zone=0,angle=60,caps=False,ao=0)
    n=dict(blast=12,touch=10,shaping=8,alter=6,conj=14,druid=9,necro=13,lamp=16,illusion=11,binding=8,myst=12)[sch];G=random.Random(sch)
    for i in range(n):
        M=RY(TAU*i/n)@TR(0,.004,.76)@UPm;s=.075;P=[(G.choice((-1,0,1))*s*.7,(j/2-.5)*2*s) for j in range(3)];m.tube([M@V3(x,y,0) for x,y in P],.011,4,F(1.1),zone=1,ao=0,angle=60)
        if G.random()<.7:y=G.uniform(-.6,.6)*s;m.tube([M@V3(-s*.6,y,0),M@V3(s*.6,y+G.uniform(-.4,.4)*s,0)],.009,4,F(1.1),zone=1,ao=0,angle=60)
        if G.random()<.4:m.lathe([(.016,0),(.012,.008),(0,.010)],8,F(1.2),zone=1,M=RY(TAU*(i+.5)/n)@TR(0,.004,.76),ao=0)
    n0=len(m.parts);E(m,TR(0,.004,0)@UPm,.44,c,h)
    m.parts[n0:]=[(ob,F(1.2 if k==0 else .95),0 if p is not None and k==0 else 1,0) for k,(ob,p,z,ao) in enumerate(m.parts[n0:])]
    return fin(m)
for _s in SC:globals()[f'fx_sig_{_s}']=(lambda s:(lambda:sigil(s)))(_s)
