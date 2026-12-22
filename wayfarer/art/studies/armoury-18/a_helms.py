from a_cloaks import *
from a_hood import hood,HD_HOOD
def HT(v): return [['press',.60 if v>.5 else v,9]]
def HM(id_,hide=None): m=Suit(id_);m.hang=h_skull;m.hide=list(HD_HELM if hide is None else hide);return m
def brim(m,v,d,w,p,droop=0,up=0,n=36,t=.010,edge=None,er=.0055,wav=0,wf=5):
    """a brim standing out from the crown. w(t): width; droop: fall at the edge; up: curl at the sides"""
    W=w if callable(w) else (lambda a:w)
    def P(a,k,o=0): b=K_(a,v(a) if callable(v) else v,d);r=W(a)*k;return b+V3(math.sin(a)*r,-droop*k**1.6+up*abs(math.sin(a))**3*k*k+o+wav*math.sin(a*wf)*k,math.cos(a)*r)
    A=[TAU*j/n for j in range(n)];ks=(0,.35,.7,1);m.loft([[P(a,k) for a in A] for k in ks]+[[P(a,k,-t) for a in A] for k in ks[::-1]],p,caps=False,angle=50)
    if edge:Q=[P(a,1,-t*.5) for a in A];m.tube(Q+[Q[0]],er,6,edge,caps=False,angle=60)
    return P
def capd(m,v0,d,p,rows=6,n=32,**k): helm(m,(v0 if callable(v0) else (lambda t:v0)),rows,d if callable(d) else (lambda t,v:d),p,n=n,**k)
def hband(m,v,h,d,p,n=36,t=.005,**k):          # a band round the head
    V=v if callable(v) else (lambda a:v);m.loft([[K_(a,V(a)+dv,d+dd) for a in[TAU*j/n for j in range(n)]] for dv,dd in((h/2,-t),(h/2-.004,t),(-h/2+.004,t),(-h/2,-t))],p,caps=False,angle=40,orient='K',**k)
def plume(m,P0,L,cols,n=9,back=.8,w=.03,seed=2,rise=.10):          # a horsetail or feathers from a point, falling back
    r=random.Random(seed)
    for i in range(n):
        a=lerp(-.5,.5,i/(n-1))+r.uniform(-.05,.05);S=[P0,P0+V3(a*.05,rise,-.03*back),P0+V3(a*.12,rise*.95,-.11*back),P0+V3(a*.17,rise*.15-.02*(i%2),-.17*back-.02*(i%3)),P0+V3(a*.19,rise*.1-L*.7,-.18*back-.01*(i%2))];ribbon(m,S,lambda u:w*(.5+.6*math.sin(pi*min(1,u*.9+.08)))*(1-.75*max(0,u-.6)/.4),cols[i%len(cols)],t=.006)
def crest(m,v0,v1,h,p,hold,n=16,w=.018,cross=False):          # a stiff brush, fore and aft or side to side
    f=(lambda u:(K_(0,lerp(v0,1,u*2),.030) if u<=.5 else K_(pi,lerp(1,v1,u*2-1),.030))) if not cross else (lambda u:(K_(pi/2,lerp(v0,1,u*2),.030) if u<=.5 else K_(-pi/2,lerp(1,v1,u*2-1),.030)))
    A=[f(i/n) for i in range(n+1)];sd=V3(1,0,0) if not cross else V3(0,0,1);R=[]
    for i,a in enumerate(A):o=(a-HC).normalized();k=math.sin(pi*lerp(.10,.92,i/n))**.6;R.append([a-sd*w,a+o*h*k*.5-sd*w*1.25,a+o*h*k-sd*w*.7,a+o*h*k*1.04,a+o*h*k+sd*w*.7,a+o*h*k*.5+sd*w*1.25,a+sd*w])
    m.loft(R,lambda co,nn,t:p(co,nn,t)*(1.10 if int((co-HC).to_tuple(3)[2]*90+(co.x*90 if cross else 0))%2 else .90),caps=True,closed=True,angle=30);m.tube([a+(a-HC).normalized()*.004 for a in A],w*.95,7,hold,squash=.6)
def cheeks(m,p,edge=None,a0=.62,a1=1.25,v0=.52,v1=.20,d=.020):          # hinged guards beside the face
    for q in(1,-1):
        R=[[K_(q*lerp(a0+x0,a1,u),v,d+.006*math.sin(pi*u)) for u in[i/5 for i in range(6)]] for v,x0 in((v0,.06),(lerp(v0,v1,.35),.0),(lerp(v0,v1,.7),.05),(v1,.24))];m.loft(R,p,caps=False,closed=False,orient='K',angle=30);m.loft([[HC+(c-HC)*.965 for c in r] for r in R],p,caps=False,closed=False,orient='-K',angle=30)
        if edge:m.tube([r[0] for r in R]+R[-1][1:]+[r[-1] for r in R[::-1][1:]],.0055,5,edge)
def nose(m,p,v0=.60,v1=.42,w0=.105,w1=.09,d=.022): m.loft([[K_(q*w,v,dd) for q,dd in((-1,d),(-.5,d+.010),(.5,d+.010),(1,d),(.5,d-.004),(-.5,d-.004))] for v,w in((v0,w0),(lerp(v0,v1,.3),w0*.78),(lerp(v0,v1,.7),w1*.82),(v1,w1*1.15),(v1-.02,w1))],p,angle=30)
def rivs(m,L,d,r=.0066,p=None): [stud(m,onK(t,v,d)@RX(pi/2),r,zone=None,paint=p or met(0xc8a050),seg=7) for t,v in L]
def strap_(m,h=0x5a3a24,v=.10,d=.004,a=1.35): m.tube([K_(lerp(-a,a,i/14),lerp(v,.50,abs(lerp(-1,1,i/14))**2.2),d) for i in range(15)],.0065,5,tone(h),squash=.5)
def horn(m,s,base,tip,mid,r,p,n=9,seg=8): S=spline([V3(s*base[0],base[1],base[2])]+[V3(s*q[0],q[1],q[2]) for q in mid]+[V3(s*tip[0],tip[1],tip[2])],4);m.tube(S,lambda u:r*(1-.92*u**1.1),seg,p,angle=40)
def a_helm_steel():
    m=HM('a_helm_steel');p=met(0xaebccb,.74,1.12,.02);e=met(0xe6c060);D=lambda t,v:.022+.016*sstep(.75,1,v);lw=low_open(.575,.10,.12,w=.95,soft=.12);capd(m,lw,D,p,n=38);rim(m,lw,.024,.0075,e)
    V=lambda t:.585;R=[[K_(t,v,.030+x) for t in[lerp(-1.28,1.28,j/18) for j in range(19)]] for v,x in((.70,.0),(.640,.012),(.585,.026),(.560,.030),(.545,.022))];m.loft(R,p,caps=False,closed=False,orient='K',angle=26);m.loft([[HC+(c-HC)*.972 for c in r] for r in R],p,caps=False,closed=False,orient='-K');m.tube(R[-2],.0055,5,e);m.tube(R[0],.0050,5,e)          # the visor, up
    for q in(1,-1):M=onK(q*1.30,.62,.030)@RX(pi/2);m.lathe([(.026,-.006),(.027,.006),(.018,.012),(0,.013)],12,e,M=M,angle=30)
    for q in(-.8,-.4,0,.4,.8):m.tube([K_(q*lerp(1,.3,u),lerp(.73,.97,u),D(0,lerp(.73,.97,u))+.001) for u in[i/6 for i in range(7)]],.0050,5,met(0xd6e0ea))
    aventail(m,0,0x4a5668,0x8492a0);P0=K_(pi,.97,.040);m.lathe([(.016,-.006),(.018,.004),(.012,.022),(.014,.028)],9,e,M=Matrix.Translation(P0));plume(m,P0+V3(0,.022,0),.26,(0x2e5ab0,0x3a6ac8,0xe8c050),n=9,w=.021);return m.finish()
def a_kettle_watch():
    m=HM('a_kettle_watch',HT(.55));p=met(0xb0b8c0,.74,1.14,.03);e=met(0xd6dce2);capd(m,.665,lambda t,v:.020+.018*sstep(.8,1,v),p,n=36);brim(m,.672,.016,.098,p,droop=.040,edge=e,er=.0060);hband(m,.700,.040,.022,cloth(0x3a62a8));crestline(m,.036,.0085,e,v0=.70,v1=.70);rivs(m,[(TAU*k/14,.735) for k in range(14)],.026);strap_(m);tower(m,onK(0,.705,.029),.030,met(0xe8dcc0));return m.finish()
def a_gilthelm():
    m=HM('a_gilthelm');p=met(0xf0be3a,.72,1.18,.02);e=met(0xfbe08a);dk=met(0x8a5a1a);lw=lambda t:lerp(.585,.13,sstep(.72,.98,abs(wr(t))));capd(m,lw,lambda t,v:.022+.014*sstep(.75,1,v),p,n=38);rim(m,lw,.024,.0080,e);nose(m,e,.60,.40)
    m.loft([[K_(t,v,.030+x) for t in[lerp(-.95,.95,j/16) for j in range(17)]] for v,x in((.640,-.004),(.625,.008),(.590,.010),(.575,-.002))],dk,caps=False,closed=False,orient='K',angle=30);[starp(m,onK(q,.608,.040),.016,e,n=8,q=.6) for q in(-.72,-.36,0,.36,.72)]
    for q in(1,-1):          # a wing on each side
        for i in range(5):M=onK(q*1.45,.62+.015*i,.030)@RZ(-q*(.30+.20*i))@RY(q*.35);feather(m,M,.17-.018*i,.026,(0xe8b030,0xfbe08a,0xfff4c8),t=.004,n=6)
        M=onK(q*1.45,.61,.034)@RX(pi/2);m.lathe([(.028,-.008),(.029,.006),(.019,.012),(0,.014)],12,dk,M=M,angle=30)
    crest(m,.64,.42,.085,cloth(0xb0281f,.8,1.2),dk,w=.017);return m.finish()
def a_helm_fire():
    m=HM('a_helm_fire');p=stone(0x46434e);q_=stone(0x5a5664);lw=lambda t:lerp(.60,.12,sstep(.66,.90,abs(wr(t))));capd(m,lw,lambda t,v:.030+.010*sstep(.7,1,v),p,n=12,rows=4,angle=2);H=h_skull
    for q in(1,-1):m.loft([[K_(q*a,v,.034+x) for a in(.18,.45,.72,.95)] for v,x in((.70,.0),(.655,.022),(.600,.026),(.575,.006))],q_,caps=False,closed=False,orient='K',angle=5)
    m.loft([[K_(q*w,v,d) for q,d in((-1,.028),(-.4,.052),(.4,.052),(1,.028))] for v,w in((.72,.10),(.62,.15),(.50,.11),(.42,.14),(.39,.10))],q_,caps=False,closed=False,orient='K',angle=5)
    for i,(t,v,h,rr,tl) in enumerate(((.42,.80,.120,.034,.35),(-.42,.80,.120,.034,.35),(.85,.76,.090,.032,.7),(-.85,.76,.090,.032,.7),(0,.88,.100,.030,.0),(1.7,.74,.070,.034,.9),(-1.7,.74,.070,.034,.9),(2.5,.80,.075,.034,.5),(-2.5,.80,.075,.034,.5),(pi,.86,.085,.032,.3))):          # columns, standing like a crown
        B=K_(t,v,.006);R=[[B+V3(rr*math.cos(a)*k,y,rr*math.sin(a)*k) for a in[TAU*j/6+.3 for j in range(6)]] for y,k in((-.01,.98),(h-.010,1.0),(h,.88))];m.loft(R,q_ if i%2 else p,angle=5)
    for pts in(((.0,.70),(.10,.77),(-.05,.84),(.08,.90)),((1.2,.45),(1.5,.55),(1.3,.65),(1.6,.72)),((-1.3,.40),(-1.6,.52),(-1.35,.62))):lavaline(m,[K_(t,v,.042) for t,v in pts],r=.0062)
    return m.finish()
def a_helm_empire():
    m=HM('a_helm_empire');p=met(0xb0b6bc,.74,1.14,.03);b=met(0xe0a83a);red=cloth(0xb8281f,.78,1.2);lw=low_open(.60,.36,.22,w=.80);capd(m,lw,lambda t,v:.020+.012*sstep(.8,1,v),p,n=36);rim(m,lw,.022,.0070,b);cheeks(m,p,b);hband(m,lambda t:lerp(.640,.60,sstep(.8,1.4,abs(wr(t)))),.036,.026,b);[m.tube([K_(q*lerp(.10,.95,u),.675+.030*math.sin(u*pi),.030) for u in[i/7 for i in range(8)]],.0055,5,b) for q in(1,-1)]
    m.loft([[V3(math.sin(t)*r,y,math.cos(t)*r-.004) for t in[lerp(1.45,TAU-1.45,j/18) for j in range(19)]] for r,y in((.265,1.330),(.292,1.290),(.330,1.262),(.326,1.256),(.284,1.284))],p,caps=False,closed=False,orient='T',angle=30,hang=h_skull);crest(m,.70,.70,.120,red,b,w=.022,cross=True);[stud(m,onK(q*1.35,.52,.026)@RX(pi/2),.013,zone=None,paint=b) for q in(1,-1)];return m.finish()
def a_helm_machine():
    m=HM('a_helm_machine');p=rust(0x6e7a80);e=met(0xc08a3e);dk=tone(0x3a3030);lw=lambda t:.10;capd(m,lw,lambda t,v:.036+.020*sstep(.85,1,v)+.010*gau(v,.5,.25),p,n=30,angle=30);rim(m,lw,.036,.0100,e)
    hband(m,.66,.030,.052,e);rivs(m,[(TAU*(k+.5)/16,.66) for k in range(16)],.058,.0068,p);m.loft([[K_(q*w,v,.056) for q in(-1,1)] for v,w in((.30,.10),(.985,.6))],e,caps=False,closed=False) if 0 else None;crestline(m,.056,.0100,e,v0=.68,v1=.30)
    for q in(1,-1):          # two round lights to see by
        M=onK(q*.40,.500,.052)@RX(pi/2);m.lathe([(.056,-.020),(.058,.012),(.050,.022),(.043,.020),(.040,.008)],16,e,M=M,angle=30);m.lathe([(.041,.008),(.030,.014),(0,.017)],14,lambda co,n,t:lerp(srgb(0xff8a28),srgb(0xffe08a),.5+.5*n.y),M=M,ao=0);[m.tube([M@V3(.044*math.cos(a),.018,.044*math.sin(a)),M@V3(-.044*math.cos(a),.018,-.044*math.sin(a))],.0032,4,dk) for a in(.5,.5+pi/2)]
    for k in range(5):m.loft([[K_(q*.20,.345-.032*k+o,.052+x) for q in(-1,-.33,.33,1)] for o,x in((.010,.0),(.006,.010),(-.006,.010),(-.010,.0))],dk,caps=False,closed=False,orient='K',angle=30)
    B=K_(1.9,.80,.040);m.lathe([(.022,-.02),(.022,.060),(.027,.064),(.027,.078),(.018,.080),(.015,.066)],10,e,M=Matrix.Translation(B),angle=30);P=spline([K_(-1.5,.36,.045),K_(-1.6,.36,.095),K_(-1.9,.50,.105),K_(-2.2,.62,.080),K_(-2.3,.66,.040)],4);m.tube(P,.0125,7,met(0xb06a3a),angle=50);return m.finish()
def a_helm_dead():
    m=HM('a_helm_dead');p=met(0x3e4450,.66,1.30,.04);e=met(0x8a94a0);bn=met(0xe0d8c2,.70,1.08);dk=hexc(0x14121c);gl=hexc(0x8ff8e0);lw=lambda t:lerp(.60,.10,sstep(.60,.80,abs(wr(t))));capd(m,lw,lambda t,v:.024+.018*sstep(.8,1,v),p,n=36);rim(m,lw,.026,.0080,e)
    R=[[K_(t,v,.030+x*math.cos(t*1.1)) for t in[lerp(-.80,.80,j/14) for j in range(15)]] for v,x in((.70,.004),(.62,.014),(.55,.010),(.46,.012),(.36,.014),(.28,.010))];m.loft(R,bn,caps=False,closed=False,orient='K',angle=40)          # the front of a skull, worn as a face
    # deep sockets with a heavy brow, hollow cheeks, the two holes of the nose, and a row of long teeth over a dark gap
    EYE=[(-.19,.010),(-.13,.075),(.02,.088),(.15,.062),(.185,-.005),(.12,-.070),(-.02,-.082),(-.14,-.058)]
    for q in(1,-1):
        m.loft([[K_(q*(.345+x*k),.515+y*k,z) for x,y in EYE] for k,z in((1.10,.0475),(1,.0480),(.70,.0440),(.02,.0400))],dk,caps=False,orient='K',ao=0)
        m.loft([[K_(q*(.345+x*k),.515+y*k,z) for x,y in EYE] for k,z in((1.34,.046),(1.22,.0530),(1.10,.0480))],bn,caps=False,orient='K',angle=40)
        m.loft([[K_(q*(.50+x*k),.375+y*k,z) for x,y in((-.10,.030),(.05,.045),(.12,.010),(.06,-.050),(-.04,-.055))] for k,z in((1,.0465),(.6,.0470),(.02,.0465))],dk,caps=False,orient='K',ao=0)
        m.loft([[K_(q*(.050+x*k),.415+y*k,z) for x,y in((-.030,.045),(.012,.035),(.040,-.030),(.010,-.046),(-.026,-.026))] for k,z in((1,.0500),(.02,.0505))],dk,caps=False,orient='K',ao=0)
    m.loft([[K_(t,v,.0410) for t in[lerp(-.56,.56,j/10) for j in range(11)]] for v in(.305,.235)],dk,caps=False,closed=False,orient='K',ao=0)
    for i in range(10):m.box((.0215,.054,.014),bn,bevel=.004,segs=1,M=onK(lerp(-.53,.53,i/9),.272-.010*abs(i-4.5)/4.5,.0385))
    for P in([(.10,.70),(.16,.655),(.12,.630),(.19,.595)],[(-.30,.695),(-.26,.665),(-.31,.640)],[(.16,.655),(.24,.660),(.29,.640)]):m.tube([K_(t,v,.0445) for t,v in P],lambda u:.0034*(1.1-u),4,dk,ao=0)
    for q in(1,-1):horn(m,q,(.175,1.60,.03),(.30,1.98,-.02),((.27,1.68,.03),(.335,1.80,.02)),.026,p);horn(m,q,(.300,1.74,.02),(.40,1.83,.05),((.35,1.77,.03),),.015,p);horn(m,q,(.325,1.84,.01),(.26,1.95,.06),((.30,1.89,.04),),.012,p)
    aventail(m,0,0x2e323c,0x5a6470);return m.finish()
def a_helm_storm():
    m=HM('a_helm_storm');cu=met(0xc47a44,.72,1.22,.03);br=met(0xe8bc5a);gs=lambda co,n,t:lerp(srgb(0x1a4a5a),srgb(0x8ad8e0),sstep(-.3,.95,n.y*.6+n.z*.35+n.x*.3));RR=.330;C=HC+V3(0,.012,0)
    vs=(.24,.29,.34,.39,.44,.49,.54,.59,.64,.70,.78,.86,.93,.985);NN=36;pt=lambda a,v,r:C+V3(math.sin(a)*math.sin(v*pi)*r,-math.cos(v*pi)*r*.98,math.cos(a)*math.sin(v*pi)*r)
    for r_,pp,og in((RR,cu,'K'),(RR-.012,lining(0x7a4a2a),'-K')):          # a round hole in front, where the window is
        V=[pt(TAU*j/NN,v,r_) for v in vs for j in range(NN)];F=[]
        for i in range(len(vs)-1):
            for j in range(NN):
                q=[i*NN+j,i*NN+(j+1)%NN,(i+1)*NN+(j+1)%NN,(i+1)*NN+j];c=sum((V[k] for k in q),V3(0,0,0))/4-C
                if c.z>0 and math.hypot(c.x,c.y)<.112:continue
                F.append(tuple(q))
        F.append(tuple((len(vs)-1)*NN+j for j in range(NN)));m.mesh(V,F,pp,angle=40,orient=og)
    m.loft([[C+V3(math.sin(a)*r,y,math.cos(a)*r) for a in[TAU*j/30 for j in range(30)]] for r,y in((.222,-.235),(.240,-.238),(.242,-.262),(.215,-.264),(.205,-.24))],br,caps=False,angle=30,orient='K')
    for a,v,r_ in((0,.50,.128),(1.35,.50,.080),(-1.35,.50,.080),(0,.80,.062)):
        d=V3(math.sin(a)*math.sin(v*pi),-math.cos(v*pi),math.cos(a)*math.sin(v*pi));M=frame(C+d*(RR-.012-r_*r_*.9),d)@RX(pi/2);m.lathe([(r_*(.84 if a==0 and v==.50 else 1.06),-.020),(r_*1.06,-.014),(r_*1.08,.022),(r_*.96,.034),(r_*.86,.030),(r_*.84,.010)],20,br,M=M,angle=30)
        if a==0 and v==.50:[m.tube([M@V3(x,.034,-r_*.86*math.sqrt(1-(x/(r_*.9))**2)),M@V3(x,.034,r_*.86*math.sqrt(1-(x/(r_*.9))**2))],.0048,5,br) for x in(-.045,.045)];[m.tube([M@V3(-r_*.80,.036,z),M@V3(r_*.80,.036,z)],.0048,5,br) for z in(-.045,.045)]          # the front window is open: her face is behind the bars
        else:m.lathe([(r_*.86,.012),(r_*.5,.022),(0,.026)],16,gs,M=M,ao=.2);[m.tube([M@V3(r_*.85*math.cos(b),.026,r_*.85*math.sin(b)),M@V3(-r_*.85*math.cos(b),.026,-r_*.85*math.sin(b))],.0042,4,br) for b in(.78,.78+pi/2)]
        [stud(m,M@TR(r_*1.0*math.sin(b),.030,r_*1.0*math.cos(b)),.0070,zone=None,paint=cu,seg=6) for b in[TAU*k/8 for k in range(8)]]
    m.lathe([(.022,-.01),(.024,.012),(.015,.018),(.013,.034),(.020,.038),(.020,.046),(0,.048)],10,br,M=Matrix.Translation(C+V3(0,RR-.004,-.05)),angle=30);m.hide=HD_HELM+[['diver',0,0]];return m.finish()
def a_helm_under():
    m=HM('a_helm_under');p=met(0x4c5468,.66,1.26,.05);e=met(0x9aa6c4);lw=lambda t:lerp(.585,.14,sstep(.66,.92,abs(wr(t))));capd(m,lw,lambda t,v:.022+.014*sstep(.75,1,v),p,n=36);rim(m,lw,.024,.0075,e);nose(m,e,.60,.42);CC=((0x7a3ad8,0xe0b8ff),(0x3a7ad8,0xb8e8ff),(0x9a4ae0,0xf0d0ff),(0x3a9ae0,0xc8f4ff))
    for i,(t,v,h,r_,z) in enumerate(((0,.74,.170,.030,0),(.34,.73,.130,.024,.3),(-.34,.73,.130,.024,-.3),(.72,.72,.100,.021,.5),(-.72,.72,.100,.021,-.5),(1.15,.71,.080,.019,.7),(-1.15,.71,.080,.019,-.7),(1.7,.72,.065,.018,.9),(-1.7,.72,.065,.018,-.9),(.16,.80,.095,.018,.1),(-.16,.80,.095,.018,-.1))):crystal(m,Matrix.Translation(K_(t,v,.010))@RZ(-z*.9)@RX(.12 if abs(t)<.5 else 0),r_,h,*CC[i%4])
    hband(m,lambda t:lerp(.625,.61,sstep(.8,1.4,abs(wr(t)))),.030,.027,e);gem(m,onK(0,.632,.036),.019,0x5a2ab8,0xd8a8ff);return m.finish()
def a_helm_sands():
    m=HM('a_helm_sands');g_=met(0xe8b440,.74,1.18,.02);lp=met(0x2a4aa8,.7,1.25);n=36;lw=lambda t:lerp(.655,.16,sstep(.86,1.05,abs(wr(t))));capd(m,lw,lambda t,v:.024+.010*sstep(.8,1,v),g_,n=n);rim(m,lw,.026,.0090,g_)
    for k in range(7):v=.735+.036*k;m.tube([K_(TAU*j/n,v,.036) for j in range(n+1)],.0088,5,lp,caps=False)
    for q in(1,-1):          # the striped cloth, falling behind each ear to the chest
        L=[]
        for i in range(12):u=i/11;y=lerp(1.505,1.075,u);x0=lerp(.222,.115,u**1.2);x1=lerp(.276,.285,math.sin(u*2.4));z0=lerp(.085,.165,u**1.5);z1=lerp(-.10,.02,u);L.append([V3(q*x0,y,z0),V3(q*lerp(x0,x1,.6),y,lerp(z0,z1,.35)+.03),V3(q*x1,y,z1)])
        for i in range(11):hh=lambda co:h_skull(co) if co.y>1.30 else (2,'head','spine',.55*sstep(1.30,1.10,co.y),0);m.loft([L[i],L[i+1]],lp if i%2 else g_,caps=False,closed=False,hang=hh,angle=40,orient='T');m.loft([[c*.985 for c in L[i]],[c*.985 for c in L[i+1]]],lp if i%2 else g_,caps=False,closed=False,hang=hh,angle=40,orient='-T')
    B=[[V3(math.sin(t)*r,y,math.cos(t)*r) for t in[lerp(1.6,TAU-1.6,j/14) for j in range(15)]] for r,y in((.275,1.55),(.290,1.45),(.280,1.34),(.240,1.24),(.200,1.14))]
    for i in range(4):hh=lambda co:h_skull(co) if co.y>1.30 else (2,'head','spine',.55*sstep(1.30,1.10,co.y),0);m.loft([[a.lerp(b,k/2) for a,b in zip(B[i],B[i+1])] for k in(0,1)],g_,caps=False,closed=False,hang=hh,orient='T',angle=50);m.loft([[a.lerp(b,k/2) for a,b in zip(B[i],B[i+1])] for k in(1,2)],lp,caps=False,closed=False,hang=hh,orient='T',angle=50)
    S=spline([K_(0,.665,.030),K_(0,.700,.070),K_(0,.745,.060),K_(0,.780,.085),K_(0,.80,.120)],4);m.tube(S,lambda u:.013*(1-.35*u),8,g_);ball(m,.020,g_,M=Matrix.Translation(S[-1])@Matrix.Diagonal((.9,.7,1.3,1)),seg=8,rows=6);M=frame(S[9],V3(0,.2,1));slab(m,crv([(0,-.040),(.030,-.010),(.034,.022),(0,.044),(-.034,.022),(-.030,-.010)],3,True),-.004,.004,lp,M=M,bevel=.002);[ball(m,.0045,hexc(0xc82a1a),M=Matrix.Translation(S[-1]+V3(q*.010,.008,.014)),seg=6,rows=4) for q in(1,-1)];return m.finish()
def a_helm_river():
    m=HM('a_helm_river');rd=met(0xb02a22,.70,1.18,.02);bk=met(0x2c2a34,.7,1.6);go=met(0xf0c048);lw=low_open(.62,.40,.28,w=.92);capd(m,lw,lambda t,v:.026+.014*sstep(.8,1,v),bk,n=36);rim(m,lw,.028,.0080,go)
    for k in range(12):t=TAU*k/12;m.tube([K_(t,lerp(max(lw(t)+.04,.66),.97,u),.040) for u in[i/5 for i in range(6)]],.0045,5,go if k%3==0 else rd)
    m.lathe([(.030,-.004),(.032,.004),(.020,.012),(.016,.024),(0,.026)],12,go,M=Matrix.Translation(K_(0,1,.036)),angle=30)
    R=[[K_(t,.660,.030+w_)+V3(0,-dy,0) for t in[lerp(-1.0,1.0,j/14) for j in range(15)]] for w_,dy in((-.004,0),(.030,.010),(.052,.028),(.048,.032),(.0,.010))];m.loft(R,rd,caps=False,closed=False,orient='K',angle=40);m.tube(R[2],.0050,5,go)
    for i in range(4):          # the neck guard, four lames that turn back at the face
        r0,r1=.262+.020*i,.290+.022*i;y0,y1=1.375-.050*i,1.318-.050*i;A=[[V3(math.sin(t)*r*1.02,y,math.cos(t)*r-.004) for t in[lerp(1.02+.03*i,TAU-1.02-.03*i,j/22) for j in range(23)]] for r,y in((r0,y0),((r0+r1)/2+.006,(y0+y1)/2),(r1,y1),(r1-.004,y1-.002))];m.loft(A,rd if i%2==0 else bk,caps=False,closed=False,orient='T',angle=30);m.loft([[c*.985+V3(0,.02,0) for c in a_] for a_ in A],bk,caps=False,closed=False,orient='-T',angle=30);m.tube(A[2],.0042,5,go)
    for q in(1,-1):          # the turned-back wings, and the great gilt horns
        m.loft([[V3(q*x,y,z) for x,y,z in r_] for r_ in(((.262,1.44,.050),(.318,1.447,.078),(.326,1.42,.030)),((.262,1.36,.050),(.330,1.362,.080),(.342,1.33,.020)))],rd,caps=True,closed=True,angle=30);O=crv([(.0,.0),(.030,.045),(.085,.080),(.130,.150),(.138,.235),(.112,.160),(.070,.115),(.014,.085),(.0,.075)],3);slab(m,[(q*x,y) for x,y in O],-.003,.004,go,M=frame(K_(0,.715,.050),V3(0,.15,1)),bevel=.0015)
    M=frame(K_(0,.715,.054),V3(0,.15,1));m.lathe([(.026,-.002),(.027,.006),(.018,.010),(0,.009)],14,rd,M=M@RX(pi/2),angle=30);return m.finish()
def a_helm_godbones():
    m=HM('a_helm_godbones');lt=tone(0x6a4630);lw=low_open(.60,.34,.18,w=.86);capd(m,lw,lambda t,v:.016,lt,n=32);rim(m,lw,.018,.0065,tone(0x4a3020));b=bone;dk=hexc(0x2a1c18)
    R=[]          # a great lizard's skull, set over the brow
    for z,y,w,h in((.315,1.545,.060,.034),(.300,1.560,.095,.048),(.250,1.590,.125,.062),(.180,1.625,.170,.074),(.080,1.660,.205,.082),(-.040,1.675,.215,.080),(-.150,1.655,.190,.074),(-.230,1.605,.130,.060)):R.append([V3(w*math.cos(a),y+h*math.sin(a) if math.sin(a)>0 else y+.35*h*math.sin(a),z) for a in[TAU*j/14 for j in range(14)]])
    m.loft(R,b,caps=True,angle=40)
    for q in(1,-1):
        m.loft([[V3(q*(.166+.010*k),1.662+.034*math.sin(a)*(1-k*.4),.150+.042*math.cos(a)*(1-k*.4)) for a in[TAU*j/10 for j in range(10)]] for k in(.6,-.8)],dk,caps=True,ao=0,angle=60);[m.lathe([(.0,.012),(.012,.006),(.009,-.030),(0,-.056)],6,b,M=TR(q*x,1.548+.010*i,z)@RX(-.15)) for i,(x,z) in enumerate(((.045,.306),(.080,.285),(.105,.250),(.130,.212),(.152,.170)))]
        horn(m,q,(.150,1.70,-.06),(.31,1.86,-.20),((.23,1.755,-.10),(.30,1.80,-.16)),.028,b);horn(m,q,(.075,1.735,-.03),(.13,1.90,-.16),((.10,1.80,-.07),),.020,b)
    for i in range(5):spike(m,Matrix.Translation(V3(0,1.745-.010*i*i*.5,.10-.075*i))@RX(-.35),.013,.050-.004*i,b,seg=6)
    m.loft([[V3(math.sin(t)*r,y,math.cos(t)*r) for t in[lerp(1.3,TAU-1.3,j/16) for j in range(17)]] for r,y in((.262,1.36),(.255,1.27),(.225,1.17))],lt,caps=False,closed=False,orient='T',hang=lambda co:(2,'head','spine',.35*sstep(1.26,1.12,co.y),0));return m.finish()
def a_helm_giant():
    m=HM('a_helm_giant',HT(.47));pw=met(0xa6a8a6,.70,1.20,.03);rp=grain(0x9a7a4a,0xc8a868,400);n=30;C=V3(0,0,HC.z);R=[[C+V3(math.sin(TAU*j/n)*r,y,math.cos(TAU*j/n)*r) for j in range(n)] for r,y in((.270,1.505),(.290,1.503),(.294,1.518),(.288,1.532),(.281,1.545),(.276,1.60),(.268,1.66),(.252,1.71),(.218,1.752),(.160,1.782),(.08,1.796),(.012,1.80))];m.loft(R,pw,caps=True,angle=30)
    for r in range(4):
        for k in range(22):t=TAU*(k+.5*(r%2))/22;y=1.575+.036*r;rr=(.2785,.272,.265,.250)[r];m.lathe([(.0110,.0),(.0092,.0022),(.005,-.0002),(0,-.001)],7,lambda co,nn,tt:srgb(0x787a7c)*lerp(.8,1.3,sstep(-.5,.8,-nn.y)),M=frame(V3(math.sin(t)*rr,y,math.cos(t)*rr),V3(math.sin(t),.15+.1*r,math.cos(t)))@RX(pi/2),ao=.2,angle=50)
    m.tube([V3(math.sin(t)*.283,1.549,math.cos(t)*.283) for t in[TAU*j/n for j in range(n+1)]],.0095,6,rp,caps=False);m.tube([K_(lerp(-1.35,1.35,i/14),lerp(.10,.56,abs(lerp(-1,1,i/14))**2.2),.006) for i in range(15)],.0085,6,rp);return m.finish()
def a_helm_bright():
    m=HM('a_helm_bright');b=met(0xd49a4a,.70,1.22,.02);hi=met(0xf0c070)
    def lw(t): a=abs(wr(t));return lerp(.16,.535,gau(a,.40,.17)**.7) if a<.78 else .12          # long cheeks, almond eyes
    lw=lambda t:(lambda a:.60 if a<.70 else lerp(.60,.13,sstep(.70,.86,a)))(abs(wr(t)));capd(m,lw,lambda t,v:.024+.016*sstep(.8,1,v),b,n=40);nose(m,b,.62,.36,.10,.085,.026)
    for q in(1,-1):R=[[K_(q*lerp(a0,a1,u),v,.026+.010*math.sin(pi*u)) for u in[i/6 for i in range(7)]] for v,a0,a1 in((.470,.52,.92),(.430,.34,.94),(.360,.20,.95),(.280,.16,.95),(.200,.20,.95),(.140,.34,.95))];m.loft(R,b,caps=False,closed=False,orient='K',angle=40);m.loft([[HC+(c-HC)*.968 for c in r] for r in R],b,caps=False,closed=False,orient='-K');m.tube([r[0] for r in R]+R[-1][1:],.0062,5,hi)
    m.tube([K_(q,.605+.030*math.cos(q*1.9),.034) for q in[lerp(-.84,.84,i/16) for i in range(17)]],.0085,6,hi);[m.tube([K_(q*lerp(.12,1.1,u),.665+.045*math.sin(u*pi*1.2),.036) for u in[i/8 for i in range(9)]],.0052,5,hi) for q in(1,-1)];rim(m,lambda t:.125,.026,.0070,hi,a0=.92,a1=TAU-.92)
    crest(m,.66,.30,.130,lambda co,n,t:srgb(0xf6f4ec) if int((co.y*1.0-co.z)*26)%2 else srgb(0x2f7ac0),hi,w=.021,n=22);return m.finish()
def a_helm_dream():
    m=HM('a_helm_dream');p=met(0xc8d4ee,.74,1.12,.02);e=met(0xf6e6b0);lw=lambda t:lerp(.60,.14,sstep(.70,.95,abs(wr(t))));capd(m,lw,lambda t,v:.022+.012*sstep(.8,1,v),p,n=38);rim(m,lw,.024,.0070,e);M=frame(K_(0,.80,.030),V3(0,.35,1));slab(m,[(x,y+.02) for x,y in crescent(.155,.30,a=2.15)],-.004,.004,e,M=M,bevel=.002);starp(m,M@TR(0,.030,0),.034,hexc(0xfff8d8),q=.42,z0=-.003,z1=.004,ao=0);[m.tube([M@V3(q*.010,.052+.0*q,0),M@V3(q*.035,.125,0)],.0016,3,e) for q in()]
    [starp(m,onK(t,v,.030),r_,e) for t,v,r_ in((.55,.68,.013),(-.55,.68,.013),(1.0,.72,.016),(-1.0,.72,.016),(1.5,.60,.012),(-1.5,.60,.012),(1.6,.80,.015),(-1.6,.80,.015),(2.4,.66,.014),(-2.4,.66,.014),(pi,.76,.018))]
    for q in(1,-1):[m.tube([K_(q*1.25,.47-.0*k,.028)+V3(0,-.05*k,0),K_(q*1.25,.47,.028)+V3(0,-.05*(k+1),0)],.0018,4,e) for k in range(2)];starp(m,Matrix.Translation(K_(q*1.25,.47,.028)+V3(0,-.115,0))@RY(q*.6),.020,e,q=.40)
    return m.finish()
def a_helm_elder():
    m=HM('a_helm_elder');bk=bark();b2=bark(0x7a5a3a,0xb89468,30);lw=lambda t:lerp(.595,.15,sstep(.70,.96,abs(wr(t))));capd(m,lw,lambda t,v:.028+.014*sstep(.75,1,v)+.004*math.sin(t*9),bk,n=36,angle=36);rim(m,lw,.030,.0095,b2);nose(m,bk,.62,.42,.11,.09,.028);LC=((0x3e6a28,0x8ab848),(0x4a7a2c,0x9ac850),(0x5e8a30,0xb8d060))
    for q in(1,-1):horn(m,q,(.130,1.69,.0),(.36,2.02,-.08),((.20,1.78,-.02),(.32,1.86,-.05)),.024,b2);horn(m,q,(.235,1.81,-.03),(.20,1.97,.04),((.225,1.89,.02),),.015,b2);horn(m,q,(.325,1.88,-.05),(.45,1.94,.0),((.39,1.90,-.02),),.014,b2);horn(m,q,(.350,1.96,-.07),(.30,2.06,-.02),((.33,2.01,-.04),),.010,b2)
    [leaf(m,onK(t,.665+.02*(k%2),.034)@RZ((-1)**k*.5+t*.3)@RX(-.45),.080,.026,*LC[k%3],t=.004,n=5) for k,t in enumerate([lerp(-2.6,2.6,i/15) for i in range(16)])];m.tube([K_(TAU*j/36,.650+.008*math.sin(j*1.9),.036) for j in range(37)],.0095,6,tone(0x5a7a3a),caps=False);[ball(m,.012,met(0xc84a2a),M=Matrix.Translation(K_(t,.655,.046)),seg=7,rows=5) for t in(-.10,.06,-.02)];return m.finish()
def a_helm_lamp():
    m=HM('a_helm_lamp');p=met(0xf0e8d6,.78,1.06,.015);e=met(0xe8b440);lw=lambda t:lerp(.590,.12,sstep(.72,.96,abs(wr(t))));capd(m,lw,lambda t,v:.022+.014*sstep(.75,1,v),p,n=38);rim(m,lw,.024,.0078,e);nose(m,e,.60,.42)
    for q in(1,-1):[slab(m,crv([(0,-.012),(.10-.012*i,.010),(.160-.022*i,.052-.004*i),(.120-.014*i,.046),(.04,.030),(0,.016)],3,True) if q>0 else [(-x,y) for x,y in crv([(0,-.012),(.10-.012*i,.010),(.160-.022*i,.052-.004*i),(.120-.014*i,.046),(.04,.030),(0,.016)],3,True)],-.003,.004,e if i%2 else p,M=onK(q*1.20,.60+.032*i,.032)@RY(q*.75)@RZ(q*(.45+.16*i)),bevel=.0015) for i in range(4)]
    B=K_(0,1,.030);m.lathe([(.040,-.012),(.044,0),(.030,.012),(.022,.022),(.034,.034),(.036,.042)],12,e,M=Matrix.Translation(B),angle=30);flame(m,Matrix.Translation(B+V3(0,.040,0)),.040,.150,(0xfff2b0,0xffb838,0xf07a1e),seg=9);O=crv([(0,.040),(.009,.022),(.018,.008),(.016,-.010),(0,-.020)],3);slab(m,symm(O),0,.006,e,M=onK(0,.665,.026),bevel=.001);return m.finish()
