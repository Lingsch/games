# The four-footed animals (Build 16.37). Each is one smooth body on 24 bones; zone 0 = coat, 1 = belly, 2 = mane or points, 3 = extra.
from soft import *
SHD=lambda p,n,a=.74,b=1.12:lerp(a,b,sstep(-.95,.85,n.y))*(1+.05*noise(p,13))
class Beast:
    def __init__(s,name,**d):
        s.d=d;s.name=name;H=d['H'];z1,z0=d['front'],d['rear']
        B={'body':(None,(0,H,(z1+z0)/2)),'chest':('body',(0,H,lerp(z0,z1,.62))),'hip':('body',(0,H,lerp(z0,z1,.34)))}
        nb,hd=d['neck'],d['head'];B['neck']=('chest',nb);B['head']=('neck',hd);B['jaw']=('head',d.get('jaw',(0,hd[1]-.03,hd[2]+.04)))
        ex,ey,ez=d['ear'];B['earL']=('head',(ex,ey,ez));B['earR']=('head',(-ex,ey,ez))
        T=d['tail'];n=len(T);tb=min(3,n-1);s.tb=[]
        for i in range(tb):q=T[round(i*(n-1)/tb)];B[f'tail{i+1}']=('hip' if i==0 else f'tail{i}',q);s.tb.append(round(i*(n-1)/tb))
        for sd,x in(('L',1),('R',-1)):
            S,E,W,P=d['fore'];B['f1'+sd]=('chest',(x*S[0],S[1],S[2]));B['f2'+sd]=('f1'+sd,(x*E[0],E[1],E[2]));B['f3'+sd]=('f2'+sd,(x*W[0],W[1],W[2]))
            S,E,W,P=d['hind'];B['h1'+sd]=('hip',(x*S[0],S[1],S[2]));B['h2'+sd]=('h1'+sd,(x*E[0],E[1],E[2]));B['h3'+sd]=('h2'+sd,(x*W[0],W[1],W[2]))
        s.b=Blob(name,B);s.b.blend=d.get('blend',.045);s.b.meta=dict(kind='quad',feet=[list(d['fore'][3]),list(d['hind'][3])])
    def trunk(s,L,k=.10):                       # ellipsoids: (bone, centre, radii)
        s.b.group(.06)
        for bn,c,r in L:s.b.ell(bn,c,r,k=k)
        return s
    def limbs(s,rf,rh,k=.035,kg=.055,foot='paw',fs=1.0,sq=None):      # radii at each joint
        b=s.b;d=s.d;b.group(kg)
        def one(x,J,R,p,ft):
            m=lambda q:(x*q[0],q[1],q[2]);sd='L' if x>0 else 'R';S,E,W,P=J;b.cap(p+'1'+sd,m(S),m(E),R[0],R[1],k,sq);b.cap(p+'2'+sd,m(E),m(W),R[1],R[2],k);b.cap(p+'3'+sd,m(W),m(P),R[2],R[3],k)
            if foot=='paw':
                r=R[4]*fs;b.ell(p+'3'+sd,(x*P[0],r*.82,P[2]+r*.45),(r*1.02,r*.80,r*1.35),k=.02)
                for i in(-1.05,-.36,.36,1.05):b.ell(p+'3'+sd,(x*P[0]+i*r*.60,r*.50,P[2]+r*(1.55-.16*abs(i))),(r*.40,r*.48,r*.62),k=.012)
        b.both(lambda x:one(x,d['fore'],rf,'f',1));b.group(kg);b.both(lambda x:one(x,d['hind'],rh,'h',0));return s
    def hooves(s,r,h,col=0x2a2420,cloven=1):
        for p,J in(('f',s.d['fore']),('h',s.d['hind'])):
            for x in(1,-1):
                P=J[3];sd='L' if x>0 else 'R'
                def f(m,x=x,P=P):
                    pt=lambda co,n,t:C(col)*(.70+.62*(.5+.5*n.y)+.25*max(0,n.z))
                    if cloven:[m.loft([[V3(x*P[0]+q*r*.50+math.sin(a)*r*.50*w,y,P[2]+r*.25+math.cos(a)*r*(1.05 if math.cos(a)>0 else .75)*w2) for a in[TAU*j/12 for j in range(12)]] for y,w,w2 in((.0,1.0,1.10),(h*.45,.96,1.0),(h,.86,.80))],pt,angle=50,zone=None) for q in(-1,1)]
                    else:m.loft([[V3(x*P[0]+math.sin(a)*r*w,y,P[2]+r*.12+math.cos(a)*r*(1.12 if math.cos(a)>0 else .86)*w) for a in[TAU*j/16 for j in range(16)]] for y,w in((0,1.12),(h*.5,1.02),(h,.90))],pt,angle=50,zone=None)
                s.b.piece(p+'3'+sd,f)
        return s
    def claws(s,L,r,col=0x2e2620,fs=1.0,rf=None,rh=None):
        for p,J,R in(('f',s.d['fore'],rf),('h',s.d['hind'],rh)):
            q=R[4]*fs
            for x in(1,-1):
                sd='L' if x>0 else 'R';P=J[3];s.b.piece(p+'3'+sd,lambda m,x=x,P=P,q=q:[claw(m,(x*P[0]+i*q*.60,q*.46,P[2]+q*(2.02-.16*abs(i))),(0,-.25,1),L,r,col) for i in(-1.05,-.36,.36,1.05)])
        return s
    def tail(s,R,k=.03,sq=None,kg=.03):
        T=s.d['tail'];n=len(T);bn=lambda i:f'tail{max(j for j in range(len(s.tb)) if s.tb[j]<=i)+1}';s.b.group(kg);s.b.chain([bn(i) for i in range(n-1)],T,R,k,sq);return s
    def ears(s,tip,r0,r1,sq=(1,1,.45),R=None,k=.02,kg=.02,inner=None,cutr=None):
        ex,ey,ez=s.d['ear'];s.b.group(kg)
        def one(x):
            a=(x*ex,ey,ez);t=(x*tip[0],tip[1],tip[2]);s.b.cap('earL' if x>0 else 'earR',a,t,r0,r1,k,sq)
            if inner:c=(x*(ex+(tip[0]-ex)*.38),ey+(tip[1]-ey)*.38,ez+(tip[2]-ez)*.38+inner[3]);s.b.cut('earL' if x>0 else 'earR',c,inner[:3],R=RZ(-x*math.atan2(tip[0]-ex,tip[1]-ey)),k=.008)
        s.b.both(one);return s
    def eyes_on(s,p,r,look=.5,sink=.30,**k):          # eyes set into the face wherever the face turns out to be
        q,g=s.b.onskin(p);d=V3(*g).lerp(V3(0,.05,1),look).normalized();q=V3(*q)-V3(*g)*r*sink*.55;return s.eyes(tuple(q),r,tuple(d),**k)
    def eyes(s,p,r,d,**k):s.b.piece('head',lambda m:[eye(m,(x*p[0],p[1],p[2]),r,(x*d[0],d[1],d[2]),**k) for x in(1,-1)]);return s
    def nose(s,p,r,col=0x1c1416,sq=(1.15,.8,.75)):s.b.piece('head',lambda m:(ball(m,1,lambda co,n,t:C(col)*(.7+.9*sstep(.2,.95,n.y)),M=TR(*p)@Matrix.Diagonal((r*sq[0],r*sq[1],r*sq[2],1)),seg=14,rows=9,zone=None),ball(m,1,hexc(0xffffff),M=TR(p[0]+r*.30,p[1]+r*sq[1]*.62,p[2]+r*sq[2]*.55)@Matrix.Diagonal((r*.26,r*.13,r*.16,1)),seg=8,rows=5,zone=None,ao=0)));return s
    def tufts(s,L,k=.02,kg=.03):                # locks of fur: (bone, root, tip, radius)
        s.b.group(kg)
        for bn,a,t,r in L:s.b.cap(bn,a,t,r,r*.12,k)
        return s
    def done(s,tris,paint,cell=None,aoK=1.0,cloth=None):s.b.skin(tris,cell);s.b.bake(paint,aoK,cloth);return s.b
def mir(L):return [q for bn,a,t,r in L for q in((bn,a,t,r),(bn.replace('L','R') if bn.endswith('L') else bn,(-a[0],a[1],a[2]),(-t[0],t[1],t[2]),r))]
ABOVE=lambda f:lambda P:f(P[:,0],P[:,1],P[:,2])
def line(pts):                                  # height of a drawn line at z: a list of (z, y)
    Z=np.array([p[0] for p in pts],float);Y=np.array([p[1] for p in pts],float);o=np.argsort(Z);return lambda z:np.interp(z,Z[o],Y[o])
def T2(m,P,r,k,zone=0,paint=None,seg=8,**kw):m.tube(spline([V3(*p) for p in P],k*2),r,seg,paint or (lambda co,n,t:SHD(co,n)),zone=zone,**{**dict(angle=60),**kw})
def mouth(m,P,r=.0035,col=0x1c1214):T2(m,P,r,2,zone=None,paint=lambda co,n,t:C(col),seg=5,ao=0)
def disc(m,p,d,r,col,sq=.8,hole=.26):              # a pig's nose
    M=aim_(p,d);m.lathe([(r*.96,-.02),(r*1.03,-.004),(r*.98,.008),(r*.80,.012),(0,.010)],18,lambda co,n,t:C(col)*(.72+.45*(.5+.5*n.y)),deform=lambda v,a:V3(v.x,v.y,v.z*sq),M=M,zone=None,angle=50)
    L=M.inverted().to_3x3()@V3(1,0,0);L=V3(L.x,0,L.z).normalized()
    for x in(1,-1):ball(m,1,lambda co,n,t:C(0x4a1e24),M=M@Matrix.Translation(L*x*r*.40+V3(0,.0115,0))@Matrix.Diagonal((r*hole*.75,.003,r*hole*1.25,1)),seg=10,rows=5,zone=None,ao=0)
SOFT=lambda g,*n:any(q in g for q in n)
# ------------------------------------------------------------------ dogs, wild and otherwise
def b_wolf():
    s=Beast('b_wolf',H=.565,front=.34,rear=-.34,neck=(0,.665,.300),head=(0,.850,.440),jaw=(0,.825,.500),ear=(.078,.945,.440),tail=[(0,.655,-.430),(0,.575,-.565),(0,.445,-.660),(0,.340,-.715),(0,.285,-.785)],
        fore=[(.105,.610,.240),(.118,.400,.175),(.112,.170,.205),(.112,.050,.222)],hind=[(.100,.610,-.290),(.122,.395,-.185),(.112,.215,-.375),(.112,.050,-.330)])
    s.trunk([('chest',(0,.570,.200),(.158,.198,.225)),('chest',(0,.655,.180),(.118,.108,.200)),('body',(0,.600,-.040),(.128,.142,.200)),('hip',(0,.605,-.275),(.138,.158,.185))])
    s.b.group(.07).cap('neck',(0,.640,.255),(0,.800,.400),.150,.118,.06).ell('neck',(0,.700,.360),(.140,.150,.120),k=.06)
    s.b.group(.045).ell('head',(0,.880,.485),(.122,.108,.120),k=.05).cap('head',(0,.850,.565),(0,.828,.728),.062,.042,.045).ell('head',(0,.925,.545),(.070,.030,.050),k=.04)
    s.b.both(lambda x:s.b.ell('head',(x*.078,.845,.500),(.052,.052,.062),k=.04));s.b.group(.012).cap('jaw',(0,.800,.560),(0,.788,.694),.046,.028,.03)
    s.ears((.108,1.100,.412),.056,.010,(1,1,.42),inner=(.026,.075,.020,.030),k=.02,kg=.03)
    RF=(.086,.056,.036,.034,.044);RH=(.115,.062,.034,.032,.042);s.limbs(RF,RH,fs=1.12).claws(.030,.0085,rf=RF,rh=RH,fs=1.12);s.tail((.046,.074,.080,.056,.008),k=.04)
    s.tufts(mir([('neck',(.080,.760,.400),(.172,.640,.380),.046),('neck',(.070,.700,.390),(.120,.545,.410),.046),('head',(.085,.862,.470),(.182,.800,.425),.036),('head',(.080,.900,.450),(.176,.878,.390),.030),('neck',(.060,.800,.300),(.105,.830,.165),.040),('chest',(.070,.720,.150),(.095,.768,.020),.040),('f1L',(.130,.420,.160),(.140,.360,.095),.026),('h1L',(.150,.500,-.350),(.150,.400,-.440),.036),('tail2',(.040,.480,-.660),(.075,.360,-.700),.030)])+[('neck',(0,.680,.420),(0,.520,.440),.052),('neck',(0,.840,.330),(0,.905,.190),.042),('chest',(0,.735,.130),(0,.800,-.020),.044),('head',(0,.965,.470),(0,1.010,.400),.026)])
    s.eyes((.074,.888,.582),.0265,(.52,.12,.86),iris=0xe8b83a,pup=.42).nose((0,.846,.764),.024)
    s.b.piece('head',lambda m:[T2(m,[(x*.030,.925,.606),(x*.070,.926,.596),(x*.104,.902,.562)],lambda u:.0125*(1-.3*u),2) for x in(1,-1)])
    s.b.piece('head',lambda m:[tooth(m,(x*.026,.806,.722),(0,-1,.05),.024,.0052) for x in(1,-1)])
    L=line([(-.9,.30),(-.62,.36),(-.42,.52),(-.2,.52),(.1,.47),(.3,.50),(.40,.64),(.46,.80),(.56,.842),(.8,.842)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y+.010*np.sin(z*60+x*20)-np.where((np.abs(x)>.085)&(y<.44),.9,0)));s.b.mark('sock',ABOVE(lambda x,y,z:np.where((y<.40)&(z>-.45),.175+.012*np.sin(z*70)-y,-.1)))
    s.b.mark('saddle',ABOVE(lambda x,y,z:np.where((z<.34)&(z>-.80),y-(.660+.030*np.sin(z*17)-.05*np.clip(z,0,1)-np.where(z<-.40,(-.40-z)*.95,0)),-.1)));s.b.mark('tip',ABOVE(lambda x,y,z:-.715-z+(.45-y)*.12));s.b.mark('ear',ABOVE(lambda x,y,z:np.where((y>.985)&(np.abs(x)>.05),(.448-(y-.945)*.22)-z,-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'tip' in g:return k*.95,2
        if 'ear' in g and 'belly' not in g:return k*.80,2
        if 'belly' in g or 'sock' in g:return k*1.02,1
        if 'saddle' in g:return k*.72,0
        return k,0
    return s.done(5200,paint)

def b_dog():
    s=Beast('b_dog',H=.400,front=.245,rear=-.245,neck=(0,.475,.210),head=(0,.600,.310),jaw=(0,.585,.355),ear=(.082,.700,.310),tail=[(0,.470,-.300),(0,.545,-.375),(0,.640,-.390),(0,.725,-.345)],
        fore=[(.078,.425,.170),(.087,.290,.130),(.083,.125,.150),(.083,.040,.162)],hind=[(.078,.425,-.205),(.094,.285,-.130),(.085,.158,-.265),(.085,.040,-.235)])
    s.trunk([('chest',(0,.405,.145),(.126,.148,.165)),('body',(0,.418,-.030),(.110,.118,.155)),('hip',(0,.428,-.190),(.112,.122,.135))]);s.b.group(.06).cap('neck',(0,.460,.185),(0,.590,.290),.102,.088,.05)
    s.b.group(.04).ell('head',(0,.655,.345),(.118,.106,.112),k=.04).cap('head',(0,.615,.425),(0,.602,.505),.062,.052,.04);s.b.both(lambda x:s.b.ell('head',(x*.034,.590,.505),(.038,.034,.040),k=.03));s.b.both(lambda x:s.b.ell('head',(x*.072,.620,.370),(.050,.050,.055),k=.03));s.b.group(.010).cap('jaw',(0,.570,.395),(0,.566,.470),.034,.026,.03)
    s.b.group(.02).both(lambda x:s.b.chain('earL' if x>0 else 'earR',[(x*.080,.722,.318),(x*.128,.690,.330),(x*.142,.610,.345),(x*.134,.560,.350)],[.026,.036,.040,.020],.02,(.45,1,1)));ear=s.b.cur
    RF=(.066,.046,.034,.034,.040);RH=(.088,.052,.033,.033,.039);s.limbs(RF,RH,fs=1.08,k=.03,kg=.045);s.tail((.034,.034,.030,.010),k=.03)
    s.tufts(mir([('neck',(.055,.560,.270),(.118,.505,.270),.034),('h1L',(.110,.350,-.250),(.112,.285,-.310),.024)])+[('neck',(0,.520,.290),(0,.395,.315),.044),('head',(0,.735,.335),(0,.785,.300),.022)])
    s.eyes((.066,.672,.440),.0250,(.42,.10,.90),iris=0x6a4020,pup=.56).nose((0,.628,.548),.021)
    s.b.piece('head',lambda m:([T2(m,[(x*.034,.712,.452),(x*.066,.718,.440),(x*.094,.700,.412)],lambda u:.0095*(1-.3*u),2,zone=0) for x in(1,-1)],[mouth(m,[(0,.612,.560),(0,.590,.556),(x*.026,.575,.545),(x*.058,.580,.500)],.0030) for x in(1,-1)]))
    s.b.piece('jaw',lambda m:T2(m,[(0,.574,.46),(0,.566,.510),(0,.552,.535),(0,.530,.538)],lambda u:.019*(1-.35*u),3,zone=None,squash=.34,paint=lambda co,n,t:C(0xf08a90)*(.75+.35*n.y)))
    s.b.markp('ear',ear,.003);L=line([(-.5,.20),(-.26,.31),(-.1,.355),(.1,.33),(.24,.38),(.32,.56),(.42,.600),(.6,.640)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y+.008*np.sin(z*70)-np.where((np.abs(x)>.062)&(y<.33),.9,0)));s.b.mark('sock',ABOVE(lambda x,y,z:np.where(z>-.40,.105+.010*np.sin(z*80+x*60)-y,-.1)));s.b.mark('blaze',ABOVE(lambda x,y,z:np.where(z>.36,.020+.026*np.clip((.70-y)*8,0,1)-np.abs(x),-.1)));s.b.mark('patch',ABOVE(lambda x,y,z:.085-np.sqrt((x-.10)**2*.4+(y-.44)**2+(z+.02)**2*.6)));s.b.mark('patch',ABOVE(lambda x,y,z:.052-np.sqrt((x+.072)**2+(y-.675)**2+(z-.42)**2)));s.b.mark('tip',ABOVE(lambda x,y,z:np.where(z<-.30,y-.672,-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if SOFT(g,'ear'):return k*.92,2
        if SOFT(g,'belly','sock','blaze','tip'):return k*1.03,1
        return (k*.95,2) if 'patch' in g else (k,0)
    return s.done(4600,paint)
def b_fox():
    s=Beast('b_fox',H=.320,front=.205,rear=-.205,neck=(0,.385,.180),head=(0,.490,.270),jaw=(0,.476,.315),ear=(.058,.565,.268),tail=[(0,.385,-.255),(0,.350,-.365),(0,.275,-.475),(0,.232,-.590),(0,.262,-.690)],
        fore=[(.060,.350,.150),(.067,.228,.115),(.063,.095,.132),(.063,.028,.142)],hind=[(.060,.348,-.175),(.073,.228,-.112),(.065,.122,-.230),(.065,.028,-.205)])
    s.trunk([('chest',(0,.326,.130),(.090,.106,.130)),('body',(0,.340,-.020),(.076,.086,.140)),('hip',(0,.346,-.160),(.086,.096,.115))],k=.07);s.b.group(.05).cap('neck',(0,.370,.155),(0,.480,.255),.082,.070,.04)
    s.b.group(.03).ell('head',(0,.522,.300),(.098,.082,.090),k=.04).cap('head',(0,.496,.365),(0,.480,.462),.044,.019,.035);s.b.group(.008).cap('jaw',(0,.466,.345),(0,.463,.440),.028,.014,.02)
    s.ears((.092,.712,.250),.046,.006,(1,1,.42),inner=(.022,.062,.018,.022),k=.02,kg=.02)
    RF=(.050,.034,.0235,.0235,.029);RH=(.068,.040,.0225,.0225,.028);s.limbs(RF,RH,fs=1.08,k=.022,kg=.035).claws(.016,.0050,rf=RF,rh=RH,fs=1.08);s.tail((.030,.060,.080,.064,.006),k=.03)
    s.tufts(mir([('head',(.070,.510,.300),(.156,.462,.262),.032),('head',(.066,.538,.290),(.146,.520,.245),.024),('neck',(.044,.460,.240),(.096,.395,.225),.028),('h1L',(.085,.290,-.205),(.088,.225,-.255),.020)])+[('neck',(0,.420,.240),(0,.310,.265),.036),('tail3',(0,.300,-.560),(0,.340,-.650),.030)])
    s.eyes((.052,.532,.372),.0200,(.42,.10,.90),iris=0xf0a030,pup=.50,slit=1).nose((0,.492,.480),.0125)
    s.b.piece('head',lambda m:[mouth(m,[(0,.478,.480),(x*.012,.470,.466),(x*.034,.478,.420)],.0022) for x in(1,-1)])
    L=line([(-.8,.10),(-.26,.265),(-.1,.290),(.1,.262),(.20,.335),(.255,.460),(.33,.512),(.47,.478)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y+.006*np.sin(z*90)-np.where((np.abs(x)>.044)&(y<.27),.9,0)));s.b.mark('sock',ABOVE(lambda x,y,z:np.where(z>-.30,.150+.010*np.sin(z*90+x*70)-y,-.1)));s.b.mark('tip',ABOVE(lambda x,y,z:-.555-z+.018*np.sin(y*110+x*60)));s.b.mark('ear',ABOVE(lambda x,y,z:np.where(y>.60,np.where(z<.262-(y-.60)*.12,.1,y-.665),-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'tip' in g:return k*1.05,1
        if 'ear' in g or 'sock' in g:return C(0x2c2024)*k*1.15,255
        return (k*1.05,1) if 'belly' in g else (k,0)
    return s.done(4600,paint)
def b_cat():
    s=Beast('b_cat',H=.228,front=.145,rear=-.145,neck=(0,.275,.122),head=(0,.332,.176),jaw=(0,.322,.200),ear=(.038,.395,.172),tail=[(0,.272,-.178),(0,.330,-.236),(0,.425,-.256),(0,.500,-.226),(0,.532,-.178)],
        fore=[(.040,.240,.100),(.045,.156,.078),(.042,.066,.090),(.042,.020,.096)],hind=[(.042,.240,-.125),(.051,.156,-.078),(.046,.086,-.155),(.046,.020,-.138)],blend=.028)
    s.trunk([('chest',(0,.230,.085),(.061,.070,.086)),('body',(0,.236,-.020),(.058,.064,.095)),('hip',(0,.242,-.110),(.062,.072,.078))],k=.05);s.b.group(.035).cap('neck',(0,.260,.110),(0,.325,.165),.052,.046,.03)
    s.b.group(.02).ell('head',(0,.352,.196),(.074,.062,.062),k=.02);s.b.both(lambda x:s.b.ell('head',(x*.016,.330,.250),(.021,.017,.018),k=.012));s.b.ell('head',(0,.316,.243),(.016,.012,.015),k=.010)
    s.ears((.060,.470,.164),.026,.003,(1,1,.40),inner=(.013,.034,.010,.013),k=.01,kg=.012)
    RF=(.032,.023,.0165,.0165,.021);RH=(.047,.028,.0155,.0155,.021);s.limbs(RF,RH,fs=1.08,k=.015,kg=.022);s.tail((.0185,.0175,.0165,.0155,.009),k=.015)
    s.tufts(mir([('head',(.055,.340,.190),(.090,.318,.172),.018)])+[('neck',(0,.290,.150),(0,.232,.170),.024)],k=.01,kg=.018)
    s.eyes((.032,.358,.243),.0165,(.36,.06,.94),iris=0xa8d840,pup=.5,slit=1.2).nose((0,.340,.2685),.0056,0xe08a90,(1.2,.8,.7))
    s.b.piece('head',lambda m:[(mouth(m,[(0,.336,.270),(0,.326,.268),(x*.010,.3215,.264),(x*.021,.326,.258)],.0013),[T2(m,[(x*.026,.331+q*.006,.256),(x*.062,.334+q*.013,.252),(x*.094,.328+q*.022,.236)],lambda u:.00085*(1.1-u),2,zone=None,paint=lambda co,n,t:C(0xf4f0e8),seg=4,ao=0) for q in(-1,0,1)]) for x in(1,-1)])
    L=line([(-.3,.10),(-.17,.18),(0,.190),(.10,.196),(.15,.270),(.19,.325),(.23,.345),(.3,.343)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y-np.where((np.abs(x)>.030)&(y<.195),.9,0)));s.b.mark('sock',ABOVE(lambda x,y,z:np.where(z>-.2,.050+.004*np.sin(z*150)-y,-.1)))
    s.b.mark('tab',ABOVE(lambda x,y,z:np.where((y>.215)&(z<.13)&(z>-.19),np.sin(z*118+np.abs(x)*16+np.sin(y*50)*.7)-.42-np.clip((.262-y)*13,0,1.2),np.where((z<-.19),np.sin(y*110)-.35,np.where((y>.375)&(z>.13),np.sin(np.abs(x)*330+1.9)-.35-np.clip((.400-y)*20,0,1),-.1)))))
    def paint(p,n,g):k=SHD(p,n);return (k*1.03,1) if SOFT(g,'belly','sock') else (k*.60,0) if 'tab' in g else (k,0)
    return s.done(4600,paint)
def b_jaguar():
    s=Beast('b_jaguar',H=.590,front=.360,rear=-.360,neck=(0,.690,.315),head=(0,.785,.450),jaw=(0,.765,.510),ear=(.086,.900,.448),tail=[(0,.665,-.440),(0,.580,-.590),(0,.440,-.690),(0,.330,-.800),(0,.335,-.930),(0,.400,-1.000)],
        fore=[(.110,.620,.245),(.126,.410,.185),(.120,.175,.215),(.120,.055,.235)],hind=[(.108,.620,-.305),(.132,.410,-.190),(.122,.222,-.385),(.122,.055,-.345)])
    s.trunk([('chest',(0,.590,.210),(.166,.190,.225)),('chest',(0,.680,.200),(.132,.100,.170)),('body',(0,.588,-.040),(.146,.160,.230)),('hip',(0,.606,-.285),(.156,.176,.190))]);s.b.group(.07).cap('neck',(0,.675,.270),(0,.785,.420),.146,.120,.06)
    s.b.group(.04).ell('head',(0,.828,.492),(.132,.112,.118),k=.05).ell('head',(0,.792,.585),(.074,.056,.062),k=.05);s.b.both(lambda x:s.b.ell('head',(x*.032,.770,.630),(.038,.034,.036),k=.025));s.b.both(lambda x:s.b.ell('head',(x*.078,.795,.520),(.060,.055,.060),k=.04));s.b.group(.010).ell('jaw',(0,.733,.580),(.052,.030,.064),k=.03)
    s.ears((.104,.952,.438),.042,.026,(1,1,.45),inner=(.026,.030,.018,.024),k=.02,kg=.02)
    RF=(.100,.070,.052,.050,.064);RH=(.132,.078,.046,.046,.060);s.limbs(RF,RH,fs=1.10).claws(.034,.0095,col=0x3a2e26,rf=RF,rh=RH,fs=1.10);s.tail((.042,.038,.035,.036,.040,.020),k=.03)
    s.eyes((.062,.842,.596),.0225,(.40,.12,.92),iris=0xd8d040,pup=.42).nose((0,.806,.652),.0190,0xb86a68)
    s.b.piece('head',lambda m:[(tooth(m,(x*.036,.745,.638),(0,-1,.04),.040,.0080),mouth(m,[(0,.790,.668),(0,.768,.666),(x*.030,.748,.652),(x*.064,.752,.600)],.0032),[T2(m,[(x*.052,.776+q*.008,.642),(x*.105,.780+q*.018,.636),(x*.150,.768+q*.034,.606)],lambda u:.0013*(1.1-u),2,zone=None,paint=lambda co,n,t:C(0xf4f0e8),seg=4,ao=0) for q in(-1,0,1)],T2(m,[(x*.032,.872,.602),(x*.062,.878,.594),(x*.092,.862,.570)],lambda u:.0115*(1-.3*u),2,zone=0)) for x in(1,-1)])
    s.b.piece('jaw',lambda m:[tooth(m,(x*.030,.752,.622),(0,1,.04),.026,.0062) for x in(1,-1)])
    L=line([(-.9,.22),(-.44,.46),(-.2,.505),(.1,.470),(.3,.52),(.42,.70),(.50,.775),(.60,.800),(.8,.798)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y+.008*np.sin(z*55)-np.where((np.abs(x)>.088)&(y<.47),.9,0)));s.b.mark('ear',ABOVE(lambda x,y,z:np.where((y>.905)&(z<.440),.1,-.1)));s.b.mark('ring',ABOVE(lambda x,y,z:np.where(z<-.62,np.sin((z*.8-y*.9)*62)-.45,-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'ear' in g:return C(0x2a2028)*k*1.2,255
        if 'ring' in g:return k*1.0,2
        return (k*1.04,1) if 'belly' in g else (k*(1.04-.22*sstep(.66,.80,p.y)*(p.z<.3)),0)
    s.b.skin(5000);D=[];rnd=random.Random(5)
    for i,(q,n) in enumerate(s.b.scatter(62,.104,lambda q,n:q[1]>.44 and -.46<q[2]<.36 and abs(n[1])<.93)):
        R=rnd.uniform(.032,.040)*(1.1 if q[1]>.6 else .92);m=rnd.choice((4,5));o=rnd.random()*TAU;D.append((q,blot(R*.62,7,.12,i),lambda p,n:SHD(p,n)*.80,0,.0022))
        for j in range(m):a=o+TAU*j/m;w=TAU/m*.36;D.append((q,[(R*rr*math.cos(a+w*t),R*rr*math.sin(a+w*t)) for rr,t in((1.18,-1),(1.30,0),(1.18,1),(.74,.8),(.66,0),(.74,-.8))],lambda p,n:SHD(p,n)*.95,2,.0030))
    # each arc of a rosette is fanned from its own middle, not the ring's
    E=[]
    for c,uv,v,z,l in D:
        if z==0:E.append((c,uv,v,z,l));continue
        mu=sum(u for u,_ in uv)/6;mv=sum(w for _,w in uv)/6;c=np.asarray(c,F32);n0=s.b.grad(c[None])[0];up=np.array([0,0,1.],F32) if abs(n0[2])<.8 else np.array([0,1.,0],F32);e1=np.cross(up,n0);e1/=np.linalg.norm(e1);e2=np.cross(n0,e1);E.append((c+e1*mu+e2*mv,[(u-mu,w-mv) for u,w in uv],v,z,l))
    for i,(q,n) in enumerate(s.b.scatter(74,.050,lambda q,n:(q[1]<.44 and q[1]>.09) or (q[2]>.34 and q[1]>.70 and (q[2]<.56 or q[1]>.86)),seed=3)):E.append((q,blot(rnd.uniform(.009,.015),6,.2,i),lambda p,n:SHD(p,n)*.95,2,.0025))
    s.b.decals(E).bake(paint);return s.b
def _pig(name,boar):
    if boar:s=Beast(name,H=.475,front=.36,rear=-.34,neck=(0,.565,.310),head=(0,.520,.430),jaw=(0,.395,.500),ear=(.096,.660,.400),tail=[(0,.545,-.440),(0,.470,-.515),(0,.385,-.530),(0,.330,-.525)],fore=[(.125,.450,.220),(.132,.305,.180),(.126,.135,.200),(.126,.045,.205)],hind=[(.115,.450,-.270),(.132,.300,-.190),(.123,.170,-.325),(.123,.045,-.295)])
    else:s=Beast(name,H=.365,front=.28,rear=-.28,neck=(0,.425,.230),head=(0,.430,.325),jaw=(0,.370,.390),ear=(.080,.545,.350),tail=[(0,.440,-.360),(0,.460,-.460)],fore=[(.095,.340,.170),(.101,.225,.140),(.097,.105,.155),(.097,.035,.160)],hind=[(.095,.340,-.200),(.106,.225,-.140),(.099,.125,-.240),(.099,.035,-.215)])
    if boar:
        s.trunk([('chest',(0,.505,.170),(.202,.245,.240)),('chest',(0,.640,.110),(.125,.135,.215)),('body',(0,.480,-.080),(.185,.200,.250)),('hip',(0,.470,-.270),(.160,.182,.180))],k=.10);s.b.group(.08).cap('neck',(0,.545,.290),(0,.530,.410),.190,.160,.08).cap('head',(0,.540,.420),(0,.425,.640),.150,.084,.08).cap('head',(0,.420,.620),(0,.382,.735),.076,.062,.05)
        s.b.both(lambda x:s.b.ell('head',(x*.075,.440,.560),(.062,.058,.090),k=.05));s.b.group(.012).cap('jaw',(0,.365,.500),(0,.335,.655),.066,.044,.04);s.ears((.150,.780,.345),.044,.006,(1,1,.42),inner=(.020,.050,.018,.020),k=.02,kg=.02)
        RF=(.096,.062,.042,.041,.046);RH=(.122,.068,.040,.039,.044);s.limbs(RF,RH,k=.03,kg=.06,foot='hoof').hooves(.050,.062).tail((.018,.013,.012,.024),k=.012);s.b.group(.02).ell('tail3',(0,.325,-.525),(.024,.040,.020),k=.01)
        M0=[]
        for i in range(12):u=i/11;z=lerp(.400,-.330,u);y=np.interp(z,[-.33,-.2,-.05,.1,.25,.40],[.630,.655,.690,.760,.740,.690]);h=.150*(1-.55*u)*(1 if i%2 else .74);M0.append(('neck' if z>.29 else 'chest' if z>.0 else 'body' if z>-.18 else 'hip',(0,y-.02,z),(0,y+h,z-.095),.042*(1-.3*u)))
        s.tufts(M0+mir([('head',(.110,.480,.470),(.200,.420,.400),.038),('head',(.120,.530,.430),(.205,.510,.345),.034),('chest',(.110,.340,.250),(.120,.215,.215),.040)]),k=.012);mane=s.b.cur
        s.b.markp('mane',mane,.006,n=None) if 0 else s.b.marks.append(('mane',lambda P,L=[q for q in mane['p'][:12]]:.006-np.min([s.b.prim(q,P) for q in L],0)))
        s.eyes_on((.125,.575,.520),.0235,.35,iris=0xd8702a,pup=.46);s.b.piece('head',lambda m:(disc(m,(0,.374,.778),(0,-.06,1),.060,0xb87a6a),[(horn(m,[(x*.052,.350,.640),(x*.098,.352,.690),(x*.124,.410,.715),(x*.116,.480,.712)],.0190,0xe8dcb8,0xfffaf0,ring=0),horn(m,[(x*.050,.395,.610),(x*.082,.392,.640),(x*.092,.425,.655)],.0125,0xe8dcb8,0xfffaf0)) for x in(1,-1)]))
        L=line([(-.6,.30),(-.3,.36),(0,.345),(.2,.33),(.35,.36),(.5,.375),(.8,.40)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y-np.where((np.abs(x)>.09)&(y<.34),.9,0)));s.b.mark('sock',ABOVE(lambda x,y,z:np.where(z>-.42,.200+.012*np.sin(z*70+x*50)-y,-.1)));s.b.mark('muz',ABOVE(lambda x,y,z:z-.665+.02*np.sin(y*60)))
        def paint(p,n,g):
            k=SHD(p,n,.70,1.10)
            if 'mane' in g:return k,2
            if 'muz' in g:return k*.82,1
            return (k*.52,0) if 'sock' in g else (k*.95,1) if 'belly' in g else (k,0)
        return s.done(5400,paint)
    s.trunk([('chest',(0,.375,.120),(.172,.186,.200)),('body',(0,.362,-.050),(.186,.196,.240)),('hip',(0,.378,-.195),(.170,.182,.180))],k=.10);s.b.group(.07).cap('neck',(0,.420,.200),(0,.430,.300),.150,.125,.06)
    s.b.group(.04).ell('head',(0,.448,.360),(.130,.124,.125),k=.04).cap('head',(0,.405,.460),(0,.398,.530),.066,.057,.04);s.b.both(lambda x:s.b.ell('head',(x*.074,.408,.395),(.062,.058,.062),k=.03));s.b.group(.012).cap('jaw',(0,.345,.395),(0,.338,.480),.048,.034,.03)
    s.b.group(.02).both(lambda x:s.b.chain('earL' if x>0 else 'earR',[(x*.070,.548,.355),(x*.118,.572,.385),(x*.142,.520,.450),(x*.138,.470,.480)],[.030,.044,.034,.006],.02,(1,.5,1)))
    RF=(.072,.050,.038,.037,.042);RH=(.092,.054,.037,.036,.041);s.limbs(RF,RH,k=.03,kg=.05,foot='hoof').hooves(.045,.048,0x8a5a58).tail((.018,.015,.013,.012,.011,.006),k=.010)
    s.eyes((.066,.486,.466),.0185,(.40,.10,.90),iris=0x4a2a1c,pup=.60);s.b.piece('head',lambda m:(disc(m,(0,.398,.580),(0,-.02,1),.055,0xf08a90),[mouth(m,[(x*.004,.352,.540),(x*.040,.350,.505),(x*.072,.368,.458)],.0030) for x in(1,-1)]))
    s.b.mark('belly',ABOVE(lambda x,y,z:.275-y-np.where((np.abs(x)>.07)&(y<.25),.9,0)));s.b.mark('patch',ABOVE(lambda x,y,z:.095-np.sqrt((x+.15)**2*.5+(y-.43)**2+(z+.06)**2*.7)));s.b.mark('patch',ABOVE(lambda x,y,z:.070-np.sqrt((x-.08)**2*.6+(y-.53)**2+(z+.20)**2)));s.b.mark('patch',ABOVE(lambda x,y,z:.046-np.sqrt((x-.080)**2+(y-.50)**2+(z-.42)**2)))
    def paint(p,n,g):k=SHD(p,n,.78,1.10);return (k*.86,2) if 'patch' in g else (k*1.02,1) if 'belly' in g else (k,0)
    return s.done(4400,paint)
def b_boar():return _pig('b_boar',1)
def b_pig():return _pig('b_pig',0)
def _deer(name,stag):
    K=1.0;s=Beast(name,H=.755,front=.33,rear=-.33,neck=(0,.850,.285),head=(0,1.165,.455),jaw=(0,1.150,.510),ear=(.062,1.262,.428),tail=[(0,.880,-.385),(0,.850,-.448),(0,.775,-.475)],fore=[(.082,.760,.225),(.088,.545,.180),(.080,.285,.205),(.080,.050,.212)],hind=[(.084,.775,-.255),(.098,.560,-.160),(.084,.345,-.325),(.084,.050,-.285)])
    s.trunk([('chest',(0,.752,.185),(.128 if not stag else .140,.170,.205)),('body',(0,.768,-.030),(.122,.142,.225)),('hip',(0,.786,-.240),(.132,.156,.165))],k=.10);n=1.28 if stag else 1
    s.b.group(.08).chain(['chest','neck','neck'],[(0,.790,.250),(0,.900,.320),(0,1.040,.395),(0,1.150,.440)],[.125*n,.092*n,.070*n,.062*(1.1 if stag else 1)],.05,(.85,1,1))
    s.b.group(.035).ell('head',(0,1.200,.480),(.078,.074,.088),k=.04).cap('head',(0,1.174,.550),(0,1.142,.660),.049,.036,.04);s.b.group(.008).cap('jaw',(0,1.130,.535),(0,1.112,.635),.030,.020,.02)
    s.b.group(.02).both(lambda x:(s.b.chain('earL' if x>0 else 'earR',[(x*.058,1.255,.430),(x*.120,1.295,.418),(x*.190,1.330,.400)],[.022,.040,.006],.02,(1,1,.5)),s.b.cut('earL' if x>0 else 'earR',(x*.128,1.300,.438),(.044,.022,.016),R=RZ(x*.52),k=.008)))
    s.limbs((.072,.042,.026,.022,.026),(.112,.058,.028,.022,.026),k=.028,kg=.05,foot='hoof').hooves(.030,.052).tail((.030,.038,.008),k=.02)
    if stag:s.tufts(mir([('neck',(.050,.960,.370),(.090,.800,.385),.046),('neck',(.060,.900,.330),(.105,.740,.320),.044)])+[('neck',(0,1.020,.430),(0,.850,.470),.050),('neck',(0,.930,.390),(0,.735,.415),.054),('chest',(0,.800,.330),(0,.630,.340),.050)],k=.02)
    s.eyes((.066,1.212,.520),.0200,(.80,.10,.55),iris=0x3a2214,pup=.62).nose((0,1.158,.694),.0170)
    s.b.piece('head',lambda m:[(mouth(m,[(0,1.146,.700),(x*.016,1.132,.690),(x*.036,1.136,.640)],.0024),T2(m,[(x*.030,1.262,.535),(x*.056,1.254,.545),(x*.074,1.236,.528)],lambda u:.0085*(1-.3*u),2,zone=0)) for x in(1,-1)])
    if stag:
        def ant(m):
            for x in(1,-1):
                A=[(x*.040,1.262,.462),(x*.085,1.350,.410),(x*.175,1.455,.360),(x*.245,1.575,.365),(x*.262,1.700,.415),(x*.225,1.800,.470)];horn(m,A,.0215,0x8a6a48,0xf4e8cc)
                for a,b,c,r in(((x*.052,1.290,.446),(x*.070,1.330,.530),(x*.062,1.400,.580),.0135),((x*.120,1.395,.388),(x*.150,1.440,.465),(x*.140,1.520,.500),.0130),((x*.200,1.495,.360),(x*.290,1.520,.375),(x*.345,1.590,.410),.0125),((x*.255,1.610,.375),(x*.325,1.670,.370),(x*.360,1.750,.400),.0110),((x*.262,1.690,.410),(x*.200,1.740,.360),(x*.180,1.810,.360),.0100)):horn(m,[a,b,c],r,0x9a7850,0xf8f0d8)
                ball(m,.026,lambda co,n,t:C(0x6a4e34)*(.7+.5*n.y),M=TR(x*.040,1.262,.462)@Matrix.Diagonal((1,.6,1,1)),seg=10,rows=6,zone=None)
        s.b.piece('head',ant)
    L=line([(-.6,.50),(-.36,.72),(-.2,.690),(.0,.672),(.2,.640),(.3,.70),(.40,.98),(.48,1.140),(.6,1.140),(.8,1.150)]);s.b.mark('belly',ABOVE(lambda x,y,z:L(z)-y+.006*np.sin(z*60)-np.where((np.abs(x)>.066)&(y<.66),.9,0)));s.b.mark('rump',ABOVE(lambda x,y,z:np.where(z<-.25,.090-np.sqrt(x*x*.9+(y-.800)**2*.7+(z+.405)**2*1.4),-.1)));s.b.mark('dark',ABOVE(lambda x,y,z:np.where(z>.60,.1,np.where(z<-.40,y-.862,-.1))));s.b.mark('sock',ABOVE(lambda x,y,z:np.where(z>-.42,.330+.012*np.sin(z*80)-y,-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'rump' in g:return k*1.08,3
        if 'dark' in g and p.z>.5:return k*.62,0
        return (k*1.03,1) if 'belly' in g else (k*.80,0) if 'sock' in g else (k*(1-.16*sstep(.86,.95,p.y)*(p.z<.3)),0)
    s.b.skin(4600)
    if not stag:s.b.decals([(q,blot(random.Random(i).uniform(.010,.016),7,.15,i),lambda p,n:SHD(p,n)*1.06,3,.0022) for i,(q,n) in enumerate(s.b.scatter(46,.058,lambda q,n:q[1]>.765 and -.33<q[2]<.24 and abs(q[0])>.035))])
    s.b.bake(paint);return s.b
def b_deer():return _deer('b_deer',0)
def b_stag():return _deer('b_stag',1)
def b_sheep():
    s=Beast('b_sheep',H=.450,front=.27,rear=-.27,neck=(0,.540,.250),head=(0,.590,.350),jaw=(0,.545,.395),ear=(.066,.622,.372),tail=[(0,.510,-.330),(0,.455,-.385),(0,.400,-.400)],fore=[(.098,.370,.165),(.104,.265,.150),(.100,.135,.162),(.100,.042,.166)],hind=[(.098,.370,-.190),(.108,.260,-.140),(.101,.145,-.225),(.101,.042,-.205)])
    s.b.group(.06).ell('chest',(0,.470,.120),(.185,.195,.200),k=.10).ell('body',(0,.465,-.030),(.195,.200,.240),k=.10).ell('hip',(0,.470,-.175),(.185,.190,.185),k=.10).cap('neck',(0,.520,.215),(0,.580,.300),.125,.090,.06)
    c0=V3(0,.468,-.010);N=62
    for i in range(N):
        z=1-2*(i+.5)/N;a=i*2.399963;q=math.sqrt(1-z*z);d=V3(q*math.cos(a),z,q*math.sin(a))
        if d.y<-.80:continue
        p=V3(c0.x+d.x*.180,c0.y+d.y*.180,c0.z+d.z*.300);b='chest' if p.z>.07 else 'hip' if p.z<-.14 else 'body';s.b.ell(b,p,.066+.012*math.sin(i*1.7),k=.018)
    s.b.both(lambda x:[s.b.ell('neck',(x*.066,.560+.05*q,.262+.03*q),.056,k=.018) for q in(-1,0,1)]);wool=s.b.cur;s.b.group(.014)
    for i,(x,y,z,r) in enumerate(((0,.690,.345,.048),(.045,.678,.340,.040),(-.045,.678,.340,.040),(.024,.700,.375,.036),(-.024,.700,.375,.036),(0,.665,.395,.030))):s.b.ell('head',(x,y,z),r,k=.014)
    top=s.b.cur;s.b.group(.02).ell('tail1',(0,.480,-.370),(.050,.055,.046),k=.02).ell('tail2',(0,.420,-.400),(.036,.048,.034),k=.02);tl=s.b.cur
    s.b.group(.020).ell('head',(0,.610,.372),(.076,.086,.078),k=.03).cap('head',(0,.590,.415),(0,.550,.480),.054,.042,.03);s.b.group(.008).cap('jaw',(0,.538,.405),(0,.520,.462),.034,.026,.02);s.b.group(.012).both(lambda x:s.b.chain('earL' if x>0 else 'earR',[(x*.062,.632,.372),(x*.112,.628,.372),(x*.165,.602,.378)],[.018,.030,.006],.012,(1,1,.55)))
    s.limbs((.052,.038,.028,.027,.032),(.060,.042,.028,.027,.032),k=.02,kg=.012,foot='hoof').hooves(.034,.044)
    s.eyes((.052,.636,.434),.0180,(.55,.12,.82),iris=0xd8b850,pup=.52).nose((0,.562,.520),.0130,0x5a3a3c);s.b.piece('head',lambda m:[mouth(m,[(0,.552,.524),(x*.016,.540,.512),(x*.034,.546,.470)],.0022,0x0c0808) for x in(1,-1)])
    W=[q for g in(wool,top,tl) for q in g['p'] if q[0] in 'ce'];Q=[q for g in s.b.gr if g not in(wool,top,tl) for q in g['p'] if q[0] in 'ce'];s.b.mark('wool',lambda P:np.min([s.b.prim(q,P) for q in Q],0)-np.min([s.b.prim(q,P) for q in W],0)-.002)
    return s.done(6400,lambda p,n,g:(SHD(p,n,.76,1.10),0) if 'wool' in g else (SHD(p,n),2),aoK=1.25)
def b_cow():
    s=Beast('b_cow',H=.840,front=.56,rear=-.56,neck=(0,.980,.500),head=(0,1.060,.740),jaw=(0,.930,.820),ear=(.120,1.105,.760),tail=[(0,1.040,-.680),(0,.860,-.765),(0,.600,-.775),(0,.400,-.770),(0,.290,-.765)],fore=[(.165,.800,.360),(.177,.555,.310),(.170,.270,.335),(.170,.065,.342)],hind=[(.170,.840,-.420),(.188,.570,-.300),(.174,.335,-.500),(.174,.065,-.455)],blend=.06)
    s.trunk([('chest',(0,.835,.330),(.255,.300,.340)),('body',(0,.815,-.020),(.280,.302,.440)),('hip',(0,.875,-.410),(.250,.262,.280)),('chest',(0,1.050,.240),(.110,.090,.260))],k=.14);s.b.both(lambda x:s.b.ell('hip',(x*.140,1.055,-.480),(.080,.075,.110),k=.08))
    s.b.group(.10).cap('neck',(0,.930,.450),(0,1.060,.700),.205,.142,.08,(.82,1,1)).chain('neck',[(0,.660,.520),(0,.790,.660),(0,.900,.760)],[.070,.060,.050],.06,(.45,1,1))
    s.b.group(.05).cap('head',(0,1.095,.775),(0,.930,.985),.135,.092,.06).ell('head',(0,.892,1.020),(.106,.084,.082),k=.05);s.b.group(.012).cap('jaw',(0,.905,.840),(0,.840,.985),.070,.054,.04)
    s.b.group(.02).both(lambda x:s.b.chain('earL' if x>0 else 'earR',[(x*.115,1.115,.762),(x*.195,1.125,.750),(x*.285,1.080,.735)],[.030,.056,.008],.02,(1,1,.48)));s.b.group(.05).ell('hip',(0,.560,-.290),(.120,.090,.140),k=.05);ud=s.b.cur;s.b.both(lambda x:[s.b.cap('hip',(x*.050,.500,z),(x*.054,.440,z),.018,.013,.02) for z in(-.24,-.34)])
    s.limbs((.150,.092,.060,.054,.064),(.205,.104,.058,.052,.062),k=.05,kg=.08,foot='hoof').hooves(.068,.085).tail((.030,.019,.016,.036,.008),k=.015)
    s.eyes((.106,1.075,.866),.0260,(.80,.12,.58),iris=0x3a2214,pup=.62)
    s.b.piece('head',lambda m:([(horn(m,[(x*.080,1.205,.755),(x*.165,1.255,.745),(x*.215,1.330,.770),(x*.212,1.395,.805)],.0310,0xe0d0b0,0x4a3a30),mouth(m,[(x*.004,.862,1.098),(x*.056,.850,1.070),(x*.094,.872,1.000)],.0040),ball(m,1,lambda co,n,t:C(0x6a3a40),M=TR(x*.040,.905,1.098)@RY(x*.4)@Matrix.Diagonal((.016,.020,.008,1)),seg=10,rows=5,zone=None,ao=0),T2(m,[(x*.054,1.138,.872),(x*.096,1.126,.880),(x*.122,1.096,.852)],lambda u:.0130*(1-.3*u),2,zone=2)) for x in(1,-1)],ball(m,.052,lambda co,n,t:SHD(co,n),M=TR(0,1.225,.765)@Matrix.Diagonal((1.2,.8,1,1)),seg=12,rows=7,zone=2)))
    s.b.marks.append(('pink',lambda P:np.maximum(.006-np.min([s.b.prim(q,P) for q in ud['p'] if q[0] in 'ce'],0),np.where(P[:,2]>.9,(P[:,2]-.965)+(.93-P[:,1])*.6,-.1))))
    s.b.mark('patch',ABOVE(lambda x,y,z:np.where(y>.32,np.sin(x*4.6+1.1+z*1.1)*np.cos(z*4.4+y*3.1+.4)+.35*np.sin(z*9.+y*5.+x*3)-.18,-.1)));s.b.mark('patch',ABOVE(lambda x,y,z:np.where((z>.66)&(y>.95),np.abs(x)-.048-np.clip((1.02-y),0,1)*.5,-.1)));s.b.mark('tuft',ABOVE(lambda x,y,z:np.where(z<-.70,.445-y,-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'pink' in g:return C(0xf0a8a4)*k,255
        if 'tuft' in g:return k*.9,2
        if 'patch' in g:return k,2
        return k,0
    return s.done(6000,paint)
# ---------- what a horse wears: blanket, saddle, girth, stirrups, bridle and reins; Thursday carries the post as well ----------
def tack(s,Y,post=0):
    b=s.b;LE,LD,BR,CR=0x8a5228,0x5c351a,0xd8a53a,0xf0e2c0;P_=lambda h,a=.70,q=1.16:(lambda co,n,t:C(h)*lerp(a,q,sstep(-.8,.9,n.y))*(1+.04*noise(co,24)))
    def cast(c,d):
        c=np.array(c,F32);d=np.array(d,F32);d/=np.linalg.norm(d);T=np.linspace(0,.6,121);Q=c+T[:,None]*d;f=b.field(Q.astype(F32));i=int(np.argmax(f>0));i=max(1,i);u=f[i-1]/(f[i-1]-f[i]) if f[i]!=f[i-1] else 0;p=Q[i-1]+(Q[i]-Q[i-1])*u;return V3(*map(float,p))
    def nrm(p):g=b.grad(np.array([tuple(p)],F32))[0];return V3(*map(float,g)).normalized()
    yc=lambda z:Y(1.10)
    def over(m,zs,A,off,th,paint,na=15,lift=None,zone=None):       # something laid over the back: from -A to A round the barrel
        R=[]
        for z in zs:
            a=A(z);O_=[];I_=[]
            for i in range(na):
                q=lerp(-a,a,i/(na-1));p=cast((0,yc(z),z),(math.sin(q),math.cos(q),0));n=nrm(p);n=V3(n.x,n.y,n.z*.3).normalized();h=off+(lift(z,q/a) if lift else 0);O_.append(p+n*(h+th));I_.append(p+n*max(-.01,off-.004))
            R.append(O_+I_[::-1])
        m.loft(R,paint,zone=zone,angle=50)
    def strap(m,G,w,th,paint,n=14,off=.002,close=0):               # a strap along the skin through the guide points
        q=spline([V3(*g) for g in G],n) if len(G)>2 else [V3(*G[0]).lerp(V3(*G[1]),i/n) for i in range(n+1)];Q=[];N=[]
        for p in q:a,g=b.onskin(tuple(p));Q.append(V3(*a));N.append(V3(*g).normalized())
        R=[]
        for i,(p,g) in enumerate(zip(Q,N)):
            t=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized();u=g.cross(t).normalized();R.append([p+u*w/2+g*off,p+u*w*.42+g*(off+th),p-u*w*.42+g*(off+th),p-u*w/2+g*off,p-g*.006])
        m.loft(R,paint,zone=None,angle=50)
    lin=lambda a,b_,n:[lerp(a,b_,i/(n-1)) for i in range(n)];rc=lambda t,k=6:1-abs(t)**k*.10
    z0,z1=(-.36,.27);nt=lambda z:(z-(z0+z1)/2)/((z1-z0)/2)
    def blanket(m):over(m,lin(z0,z1,9),lambda z:1.62*rc(nt(z)),.004,.010,lambda co,n,t:(.70+.50*sstep(-.8,.9,n.y))*(1+.05*noise(co,30)),na=14,zone=3)
    b.piece('*',blanket)
    def trim(m):                                                   # its pale border
        for z in(z0+.020,z1-.020):
            a=1.62*rc(nt(z));pts=[cast((0,yc(z),z),(math.sin(q),math.cos(q),0)) for q in lin(-a,a,13)];R=[]
            for p in pts:g=nrm(p);R.append([p+V3(0,0,.013)+g*.013,p+V3(0,0,.013)+g*.0165,p+V3(0,0,-.013)+g*.0165,p+V3(0,0,-.013)+g*.013])
            m.loft(R,P_(CR),zone=None,angle=40)
    b.piece('*',trim)
    s0,s1=(-.27,.20);st=lambda z:(z-s0)/(s1-s0)
    def flap(m):over(m,lin(s0+.02,s1-.01,10),lambda z:.86+.66*math.exp(-((z+.005)/.115)**4),.015,.010,P_(LE),na=14)
    b.piece('*',flap)
    def seat(m):
        prof=lambda z:.030+.070*sstep(.74,1.,st(z))+.092*sstep(.34,.02,st(z))-.004*math.cos((st(z)-.5)*3)
        over(m,lin(s0,s1,13),lambda z:.66-.18*sstep(.72,1.,st(z))-.06*sstep(.2,0,st(z)),.018,.006,lambda co,n,t:C(LE)*lerp(.62,1.26,sstep(-.6,.95,n.y))*(1.10 if n.y>.93 else 1),na=11,lift=lambda z,q:prof(z)*max(0,math.cos(q*1.5))**.75)
        for z,h,a in((s0+.004,.128,.60),(s1-.004,.108,.46)):         # the rolled edges, pommel and cantle
            pts=[];
            for q in lin(-a,a,13):p=cast((0,yc(z),z),(math.sin(q),math.cos(q),0));pts.append(p+nrm(p)*(.020+h*max(0,math.cos(q/a*1.45))**.7))
            m.tube(pts,.0125,7,P_(LD),zone=None,angle=70)
        for x in(1,-1):
            for z in(-.17,.12):p=cast((0,yc(z),z),(x*math.sin(.74),math.cos(.74),0));g=nrm(p);ball(m,.0105,P_(BR,.7,1.35),M=TR(*(p+g*.030)),seg=8,rows=5)
    b.piece('body',seat)
    def girth(m):
        for z in(.115,):strap(m,[tuple(cast((0,yc(z),z),(math.sin(q),math.cos(q),0))) for q in lin(1.30,2*math.pi-1.30,15)],.062,.009,P_(LD),n=2,off=.003)
    b.piece('*',girth)
    def irons(m):                                                  # stirrups, hung from under the flaps
        for x in(1,-1):
            t=cast((0,yc(0),.03),(x*math.sin(1.15),math.cos(1.15),0));t=t+V3(x*.030,0,0);f=V3(x*.315,Y(1.0),.085);d=(t-f).normalized();u=V3(0,0,1);w=.017
            m.loft([[p+u*w,p+u*w+V3(x*.007,0,0),p-u*w+V3(x*.007,0,0),p-u*w] for p in(t,t.lerp(f,.5),f)],P_(LD),zone=None,angle=40)
            L=[V3(f.x,f.y-.110*(.5-.5*math.cos(a)) if 0 else f.y-.052+.056*math.cos(a)*(1 if math.cos(a)>0 else .95),f.z+.054*math.sin(a)*(1 if math.cos(a)<0.2 else .80)) for a in lin(0,TAU,13)];m.tube([V3(0,0,0)+p for p in L],.0068,5,P_(0xc9ced6,.6,1.3),zone=None,angle=70)
            m.box((.052,.010,.092),P_(0xb4bac4,.6,1.25),bevel=.003,M=TR(f.x,f.y-.106,f.z),zone=None)
    b.piece('body',irons)
    # the bridle: noseband, browband, crown, cheek pieces, and the bit
    HY=lambda y:Y(y)
    def bridle(m):
        ax=(V3(0,HY(1.625),1.185)-V3(0,HY(1.800),1.000)).normalized();c=V3(0,HY(1.705),1.100);e1=V3(1,0,0);e2=ax.cross(e1).normalized()
        strap(m,[tuple(cast(tuple(c),tuple(e1*math.sin(q)+e2*math.cos(q)))) for q in lin(0,TAU,17)],.026,.0065,P_(LD),n=1)
        for x in(1,-1):
            strap(m,[(x*.090,HY(1.970)-.02,.835),(x*.115,HY(1.880),.905),(x*.100,HY(1.760),.985),(x*.088,HY(1.660),1.075),(x*.080,HY(1.590),1.135)],.022,.0060,P_(LD),n=3)
            strap(m,[(x*.108,HY(1.918),.895),(x*.085,HY(1.945),.985),(x*.030,HY(1.945),1.030),(0,HY(1.945),1.035)],.020,.0062,P_(LD),n=3)
            q,g=b.onskin((x*.080,HY(1.588),1.140));q=V3(*q)+V3(*g)*.010;m.tube([q+V3(0,.024*math.cos(a),.024*math.sin(a)) for a in lin(0,TAU,11)],.0052,5,P_(BR,.7,1.35),zone=None,angle=70);ball(m,.0125,P_(BR,.7,1.35),M=TR(*(V3(*b.onskin((x*.108,HY(1.905),.905))[0])+V3(x*.008,0,0))),seg=8,rows=5)
        strap(m,[(.090,HY(1.950),.835),(.050,HY(2.0),.800),(0,HY(2.01),.790),(-.050,HY(2.0),.800),(-.090,HY(1.950),.835)],.024,.0065,P_(LD),n=4,off=.012)
    b.piece('head',bridle)
    def reins(m):
        for x in(1,-1):m.tube(spline([V3(x*.092,HY(1.585),1.130),V3(x*.150,HY(1.560),.960),V3(x*.172,HY(1.535),.740),V3(x*.150,HY(1.520),.520),V3(x*.070,HY(1.500),.330),V3(0,HY(1.488),.270)],4),.0085,5,P_(LD),zone=None,angle=70)
    b.piece('*',reins)
    if not post:return
    def bags(m):                                                   # the post: two satchels, too many letters
        for x in(1,-1):
            z=-.455;p=cast((0,yc(z),z),(x,.10,0));c=V3(x*(abs(p.x)+.052),Y(1.055),z);R=[]
            for k,(w,h,dx) in enumerate(((.150,.155,-.052),(.172,.178,-.030),(.172,.178,.020),(.142,.150,.046))):R.append([c+V3(x*dx,*(lambda a:(h/2*math.copysign(abs(math.cos(a))**.55,math.cos(a)),w/2*math.copysign(abs(math.sin(a))**.55,math.sin(a))))(TAU*i/12)) for i in range(12)])
            m.loft(R if x>0 else [r[::-1] for r in R],P_(LE,.62,1.12),zone=None,angle=45)
            F=[]                                                    # the flap over the front, pointed, with a buckle
            for zz in lin(-.080,.080,7):
                t=abs(zz)/.080;F.append([c+V3(x*(.052),.030-.075*(1-t**1.6)-.012,zz),c+V3(x*(.060),.030-.075*(1-t**1.6)-.012,zz),c+V3(x*.058,.082,zz*1.03),c+V3(x*.010,.101,zz*1.04),c+V3(x*-.045,.103,zz*1.03),c+V3(x*-.045,.092,zz*1.03),c+V3(x*.008,.090,zz*1.03),c+V3(x*.048,.076,zz*1.02)])
            m.loft(F,P_(LD,.70,1.2),zone=None,angle=50);m.box((.010,.034,.030),P_(BR,.7,1.35),bevel=.003,M=TR(c.x+x*.060,c.y-.052,c.z),zone=None)
            for i,(dz,ry,h) in enumerate(((-.045,.10,.055),(.000,-.08,.075),(.040,.16,.048))):m.box((.006,.085,.058),(lambda co,n,t,q=(0xf6ecd2,0xe8d8b0,0xf4e6c8)[i]:C(q)*lerp(.75,1.1,sstep(-.6,.8,n.y+n.x*.3))),bevel=.001,M=TR(c.x-x*(.012+.012*i),c.y+.062+h*.55,c.z+dz)@RX(ry),zone=None)
        z=-.455
        strap(m,[tuple(cast((0,yc(z),z),(math.sin(q),math.cos(q),0))) for q in lin(-1.30,1.30,13)],.050,.008,P_(LD),n=2,off=.010)
        # a post horn on the near side
        H=[V3(.262,Y(1.215),-.300),V3(.290,Y(1.120),-.290),V3(.285,Y(1.055),-.240),V3(.280,Y(1.090),-.175),V3(.290,Y(1.165),-.165)];q=spline(H,5);m.tube(q,lambda u:.010+.004*u+.022*sstep(.72,1,u),9,P_(BR,.62,1.40),zone=None,angle=70)
    b.piece('hip',bags)
def _horse(name,pony,gear=0):
    # the pony is the same animal, shorter in the leg, thicker in the neck, with more mane than sense
    a,b=(1.,1.) if not pony else (.84,1.10);Y=lambda y:y*(1 if not pony else .835);W=1.0 if not pony else .97
    s=Beast(name,H=Y(1.115),front=.60,rear=-.60,neck=(0,Y(1.275),.500),head=(0,Y(1.830),.860),jaw=(0,Y(1.750),.930),ear=(.048,Y(1.965),.858),tail=[(0,Y(1.330),-.690),(0,Y(1.235),-.830),(0,Y(.930),-.900),(0,Y(.640),-.890),(0,Y(.420),-.850)],
        fore=[(.135,Y(1.100),.400),(.148,Y(.805),.340),(.138,Y(.430),.372),(.138,Y(.085),.380)],hind=[(.140,Y(1.140),-.460),(.162,Y(.805),-.320),(.142,Y(.500),-.545),(.142,Y(.085),-.490)],blend=.07)
    e=lambda bn,c,r:(bn,(c[0],Y(c[1]),c[2]),r);s.trunk([e('chest',(0,1.120,.370),(.215*b,.275*a,.300)),e('body',(0,1.095,-.020),(.226*b,.255*a,.430)),e('hip',(0,1.165,-.430),(.232*b,.258*a,.280)),e('chest',(0,1.300,.300),(.090,.100,.200))],k=.13);s.b.both(lambda x:s.b.ell('hip',(x*.090,Y(1.255),-.480),(.130,.135*a,.200),k=.08))
    s.b.group(.12).chain(['chest','neck','neck'],[(0,Y(1.190),.400),(0,Y(1.350),.580),(0,Y(1.600),.740),(0,Y(1.800),.840)],[.210,.165*b,.128*b,.108],.06,(.74,1,1))
    s.b.group(.05).ell('head',(0,Y(1.858),.920),(.104,.126,.138),k=.05).cap('head',(0,Y(1.800),1.000),(0,Y(1.625),1.185),.102,.072,.06,(.86,1,1)).ell('head',(0,Y(1.590),1.215),(.073,.070,.070),k=.04);s.b.both(lambda x:s.b.ell('head',(x*.046,Y(1.775),.925),(.046,.105,.095),k=.04));s.b.group(.012).cap('jaw',(0,Y(1.690),1.000),(0,Y(1.560),1.140),.056,.048,.04)
    s.b.group(.02).both(lambda x:(s.b.chain('earL' if x>0 else 'earR',[(x*.046,Y(1.945),.866),(x*.058,Y(2.035),.862),(x*.056,Y(2.110)+.01,.888)],[.024,.034,.006],.015,(1,1,.70)),s.b.cut('earL' if x>0 else 'earR',(x*.060,Y(2.030),.900),(.016,.045,.020),k=.008)))
    s.limbs((.135,.080,.052,.041,.052),(.195,.098,.054,.041,.052),k=.05,kg=.08,foot='hoof').hooves(.066,.088,cloven=0)
    # tail and mane: heavy locks, a little apart at the ends
    s.b.group(.03).chain(['tail1','tail2','tail2','tail3'],s.d['tail'],[.042,.072,.088,.078,.012],.04);s.b.cap('tail3',(.02,Y(.640),-.890),(.055,Y(.440),-.860),.050,.008,.03).cap('tail2',(-.02,Y(.800),-.900),(-.060,Y(.560),-.905),.046,.008,.03);tl=s.b.cur
    s.b.group(.012);n=9
    for i in range(n):
        u=i/(n-1);c=V3(0,0,0);P=[(0,Y(1.965),.830),(0,Y(1.860),.755),(0,Y(1.660),.655),(0,Y(1.460),.520),(0,Y(1.365),.380)];q=spline([V3(*p) for p in P],8);c=q[round(u*(len(q)-1))];L=lerp(.34,.26,u)*(1 if not pony else 1.25);bn='head' if u<.12 else 'neck' if u<.84 else 'chest'
        s.b.chain(bn,[(0,c.y+.034,c.z),(.104*b,c.y-L*.36,c.z+.030),(.140*b+.012*(i%2),c.y-L*(1 if i%2 else .82),c.z+.012+.03*math.sin(i*2))],[.050,.047,.006],.012,(.72,1,1.05)).ell(bn,(0,c.y+.030,c.z),(.034,.056,.060),k=.02)
    s.b.chain('head',[(0,Y(1.985),.850),(.012,Y(1.965),.965),(.020,Y(1.860),1.050)],[.036,.040,.008],.03,(1.15,1,.7));mn=s.b.cur
    s.b.marks.append(('mane',lambda P,L=[q for q in mn['p'] if q[0] in 'ce'],K=[q for q in tl['p'] if q[0] in 'ce']:np.maximum(.010-np.min([s.b.prim(q,P) for q in L],0),.030-np.min([s.b.prim(q,P) for q in K],0))))
    s.eyes_on((.110,Y(1.862),.990),.0290,.16,iris=0x3a2214,pup=.62)
    s.b.piece('head',lambda m:[(ball(m,1,lambda co,n,t:C(0x140c0c),M=TR(x*.050,Y(1.602),1.270)@RY(x*.75)@Matrix.Diagonal((.013,.020,.007,1)),seg=10,rows=5,zone=None,ao=0),mouth(m,[(x*.004,Y(1.548),1.274),(x*.042,Y(1.546),1.244),(x*.058,Y(1.578),1.168)],.0040),T2(m,[(x*.056,Y(1.935),1.018),(x*.090,Y(1.924),1.008),(x*.108,Y(1.890),.965)],lambda u:.0135*(1-.3*u),2,zone=0)) for x in(1,-1)])
    if gear:tack(s,Y,gear>1)
    s.b.mark('muz',ABOVE(lambda x,y,z:np.where(z>1.05,.050*a+(z-1.175)*.9+(Y(1.640)-y)*.5,-.1)));s.b.mark('blaze',ABOVE(lambda x,y,z:np.where((z>1.0)&(y>Y(1.64)),.022+.018*np.sin((y-Y(1.6))*9)-np.abs(x)-np.clip(Y(1.62)+(1.23-z)*.95-y,0,1),-.1)));s.b.mark('sock',ABOVE(lambda x,y,z:np.where(z>-.72,Y(.300)+.014*np.sin(z*50+x*30)-y,-.1)));s.b.mark('belly',ABOVE(lambda x,y,z:np.where((y<Y(1.0))&(y>Y(.7)),(Y(.905)-y)-np.where((np.abs(x)>.115)&(y<Y(.90)),.9,0),-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'mane' in g:return k*.98,2
        if 'blaze' in g and 'muz' not in g:return C(0xf6f0e4)*k*.98,255
        if 'muz' in g:return k*.62,0
        return (k*.55,0) if 'sock' in g else (k*1.0,1) if 'belly' in g else (k,0)
    return s.done(6200,paint)
def b_horse():return _horse('b_horse',0,1)
def b_pony():return _horse('b_pony',1)
def b_thursday():return _horse('b_thursday',1,2)
def b_bear():
    s=Beast('b_bear',H=.765,front=.48,rear=-.48,neck=(0,.905,.430),head=(0,.950,.620),jaw=(0,.860,.740),ear=(.122,1.095,.640),tail=[(0,.880,-.590),(0,.855,-.650)],fore=[(.200,.760,.330),(.218,.480,.270),(.208,.200,.300),(.208,.080,.315)],hind=[(.190,.740,-.350),(.220,.455,-.245),(.205,.215,-.420),(.205,.080,-.375)],blend=.07)
    s.trunk([('chest',(0,.775,.250),(.290,.310,.320)),('chest',(0,.985,.210),(.180,.155,.240)),('body',(0,.762,-.080),(.305,.315,.360)),('hip',(0,.770,-.350),(.288,.300,.260))],k=.14);s.b.group(.10).cap('neck',(0,.890,.380),(0,.945,.600),.230,.180,.08)
    s.b.group(.06).ell('head',(0,.975,.700),(.182,.158,.165),k=.06).cap('head',(0,.915,.830),(0,.893,.930),.088,.070,.05);s.b.both(lambda x:s.b.ell('head',(x*.110,.910,.690),(.080,.080,.085),k=.05));s.b.group(.012).cap('jaw',(0,.845,.780),(0,.835,.895),.062,.046,.04)
    s.b.group(.03).both(lambda x:(s.b.ell('earL' if x>0 else 'earR',(x*.126,1.112,.640),(.060,.058,.030),k=.02),s.b.cut('earL' if x>0 else 'earR',(x*.128,1.114,.672),(.034,.034,.020),k=.01)))
    RF=(.176,.126,.100,.094,.100);RH=(.205,.140,.095,.090,.096);s.limbs(RF,RH,k=.06,kg=.09,fs=1.04).claws(.062,.0135,col=0x2a221c,rf=RF,rh=RH,fs=1.04);s.b.group(.04).cap('tail1',s.d['tail'][0],s.d['tail'][1],.060,.050,.03)
    s.tufts(mir([('head',(.120,.900,.660),(.222,.800,.620),.052),('f1L',(.240,.480,.230),(.262,.360,.140),.050),('h1L',(.250,.520,-.420),(.255,.390,-.510),.054),('chest',(.150,.560,.240),(.165,.430,.200),.060)])+[('neck',(0,.800,.560),(0,.640,.560),.070),('chest',(0,1.090,.220),(0,1.170,.080),.060),('chest',(0,1.075,.100),(0,1.120,-.050),.054)],k=.03,kg=.05)
    s.eyes((.072,.992,.852),.0195,(.40,.14,.90),iris=0x4a2a18,pup=.60).nose((0,.925,.990),.034)
    s.b.piece('head',lambda m:[(mouth(m,[(0,.898,1.000),(0,.872,.992),(x*.030,.854,.975),(x*.070,.862,.900)],.0042),tooth(m,(x*.032,.852,.968),(0,-1,.05),.030,.0072),T2(m,[(x*.040,1.040,.856),(x*.078,1.040,.850),(x*.112,1.012,.822)],lambda u:.0155*(1-.3*u),2,zone=0)) for x in(1,-1)])
    s.b.mark('muz',ABOVE(lambda x,y,z:np.where(y>.78,(z-.835)+(.93-y)*.35,-.1)));s.b.mark('bib',ABOVE(lambda x,y,z:np.where(z>.30,.050-np.abs(np.sqrt(x*x+(y-.86)**2)-.200)+np.where(y>.80,-.2,0),-.1)));s.b.mark('foot',ABOVE(lambda x,y,z:.180+.014*np.sin(z*40+x*30)-y))
    def paint(p,n,g):
        k=SHD(p,n,.70,1.12)
        if 'muz' in g or 'bib' in g:return k*1.02,1
        return (k*.62,0) if 'foot' in g else (k*.92,1) if 'belly' in g else (k*(1-.12*sstep(1.0,1.12,p.y)*(p.z<.4)),0)
    return s.done(6000,paint)
def b_ape():
    # walks on its knuckles; the arms do the work
    s=Beast('b_ape',H=.740,front=.30,rear=-.28,neck=(0,1.080,.300),head=(0,1.190,.390),jaw=(0,1.110,.470),ear=(.142,1.215,.385),tail=[(0,.640,-.400),(0,.620,-.420)],fore=[(.285,.980,.240),(.352,.590,.230),(.325,.170,.290),(.325,.060,.300)],hind=[(.160,.600,-.250),(.232,.370,-.110),(.190,.150,-.270),(.190,.055,-.220)],blend=.07)
    s.trunk([('chest',(0,.930,.170),(.300,.270,.250)),('chest',(0,.860,.260),(.220,.200,.170)),('body',(0,.760,-.030),(.255,.240,.250)),('hip',(0,.640,-.220),(.215,.200,.190))],k=.14);s.b.both(lambda x:s.b.ell('chest',(x*.265,1.020,.190),(.140,.140,.150),k=.08))
    s.b.group(.10).cap('neck',(0,1.060,.250),(0,1.170,.370),.190,.150,.08);s.b.group(.05).ell('head',(0,1.215,.415),(.148,.150,.142),k=.05).ell('head',(0,1.330,.360),(.070,.090,.100),k=.07).ell('head',(0,1.255,.515),(.118,.034,.050),k=.03).cap('head',(0,1.150,.500),(0,1.120,.560),.086,.072,.04).both(lambda x:s.b.ell('head',(x*.026,1.178,.572),(.026,.018,.022),k=.012));s.b.group(.012).ell('jaw',(0,1.070,.525),(.072,.036,.060),k=.03)
    s.b.group(.015).both(lambda x:s.b.ell('earL' if x>0 else 'earR',(x*.150,1.215,.385),(.020,.036,.030),k=.015))
    s.limbs((.150,.128,.100,.084,.086),(.150,.105,.072,.066,.076),k=.06,kg=.09,foot='x');s.b.group(.02)
    def hand(x):
        sd='L' if x>0 else 'R';s.b.ell('f3'+sd,(x*.325,.082,.312),(.086,.076,.082),k=.02);[s.b.chain('f3'+sd,[(x*(.325+i*.040),.080,.352),(x*(.325+i*.042),.040,.384),(x*(.325+i*.040),.030,.326)],[.030,.028,.022],.010) for i in(-1.5,-.5,.5,1.5)];s.b.cap('f3'+sd,(x*.250,.110,.320),(x*.235,.052,.360),.027,.022,.015)
    s.b.both(hand);s.b.group(.02).both(lambda x:(s.b.ell('h3'+('L' if x>0 else 'R'),(x*.190,.052,-.150),(.070,.046,.110),k=.02),[s.b.ell('h3'+('L' if x>0 else 'R'),(x*(.190+i*.028),.030,-.040),(.017,.021,.032),k=.010) for i in(-1.5,-.5,.5,1.5)]))
    s.tufts(mir([('f2L',(.390,.480,.200),(.420,.340,.110),.050),('f2L',(.380,.400,.220),(.405,.260,.140),.044),('f1L',(.345,.800,.170),(.405,.680,.080),.056),('head',(.110,1.140,.390),(.178,1.040,.350),.044),('hip',(.170,.520,-.300),(.200,.410,-.400),.050)])+[('head',(0,1.390,.370),(0,1.450,.280),.036)],k=.03,kg=.05)
    s.eyes_on((.048,1.222,.60),.0185,.75,iris=0xc07a2a,pup=.52);s.b.piece('head',lambda m:([(ball(m,1,lambda co,n,t:C(0x140c0c),M=TR(x*.024,1.170,.592)@Matrix.Diagonal((.0115,.0085,.007,1)),seg=10,rows=5,zone=None,ao=0),mouth(m,[(0,1.106,.634),(x*.036,1.100,.618),(x*.070,1.112,.568)],.0042),tooth(m,(x*.034,1.104,.616),(0,-1,.06),.034,.0082)) for x in(1,-1)]))
    s.b.mark('face',ABOVE(lambda x,y,z:np.where((z>.46)&(y>1.03),np.maximum(.088-np.sqrt(x*x*.9+(y-1.128)**2*1.4),.062-np.sqrt((np.abs(x)-.046)**2*.9+(y-1.222)**2*1.5)),-.1)));s.b.mark('bare',ABOVE(lambda x,y,z:np.where((z>.02)&(y>.72)&(y<1.02)&(np.abs(x)<.25),(z-.330)+.15*np.abs(x)+.02,np.where((y<.105)|((np.abs(x)>.13)&(np.abs(y-1.215)<.034)&(np.abs(z-.39)<.03)&(np.abs(x)>.150)),.1,-.1))));s.b.mark('back',ABOVE(lambda x,y,z:np.where((z<.10)&(y>.74),(.09-z)-np.abs(x)*.25-.02*np.sin(y*40),-.1)))
    def paint(p,n,g):
        k=SHD(p,n,.68,1.12)
        if 'face' in g or 'bare' in g:return k,1
        return (k,2) if 'back' in g else (k,0)
    return s.done(6600,paint)
def b_rabbit():
    s=Beast('b_rabbit',H=.158,front=.085,rear=-.085,neck=(0,.190,.070),head=(0,.240,.108),jaw=(0,.232,.135),ear=(.024,.302,.104),tail=[(0,.165,-.125),(0,.185,-.150)],fore=[(.036,.135,.075),(.039,.092,.062),(.037,.045,.080),(.037,.016,.090)],hind=[(.056,.150,-.060),(.068,.105,.000),(.063,.042,-.085),(.063,.016,-.030)],blend=.022)
    s.trunk([('chest',(0,.146,.050),(.062,.070,.072)),('body',(0,.152,-.020),(.074,.084,.085)),('hip',(0,.156,-.055),(.080,.090,.080))],k=.05);s.b.group(.04).cap('neck',(0,.180,.065),(0,.235,.105),.050,.042,.03)
    s.b.group(.02).ell('head',(0,.258,.130),(.058,.054,.062),k=.02).ell('head',(0,.243,.180),(.032,.026,.024),k=.02);s.b.both(lambda x:s.b.ell('head',(x*.030,.240,.158),(.024,.022,.026),k=.015))
    s.b.group(.012).both(lambda x:(s.b.chain('earL' if x>0 else 'earR',[(x*.022,.300,.106),(x*.040,.380,.088),(x*.046,.470,.058)],[.016,.0235,.008],.012,(1,1,.55)),s.b.cut('earL' if x>0 else 'earR',(x*.039,.380,.106),(.0125,.058,.012),R=RX(-.26)@RZ(-x*.16),k=.006)))
    RF=(.026,.019,.0145,.0140,.0175);RH=(.062,.036,.0165,.0160,.0190);s.limbs(RF,RH,k=.02,kg=.03,fs=1.05);s.b.group(.012).both(lambda x:s.b.cap('h3'+('L' if x>0 else 'R'),(x*.063,.018,-.085),(x*.063,.016,-.005),.0175,.0185,.01));s.b.group(.008).ell('tail1',(0,.178,-.140),(.034,.034,.030),k=.01)
    s.eyes((.045,.268,.158),.0155,(.86,.08,.50),iris=0x2e1a12,pup=.68).nose((0,.252,.203),.0060,0xe08a90,(1.2,.8,.7))
    s.b.piece('head',lambda m:[(mouth(m,[(0,.248,.2055),(0,.238,.202),(x*.009,.232,.196)],.0013),[T2(m,[(x*.024,.244+q*.005,.190),(x*.058,.247+q*.012,.184),(x*.084,.240+q*.020,.168)],lambda u:.00085*(1.1-u),2,zone=None,paint=lambda co,n,t:C(0xf4f0e8),seg=4,ao=0) for q in(-1,0,1)]) for x in(1,-1)]);s.b.piece('head',lambda m:m.box((.013,.012,.004),lambda co,n,t:C(0xfaf6ea)*(.85+.2*n.y),.001,M=TR(0,.229,.199),zone=None))
    s.b.mark('belly',ABOVE(lambda x,y,z:np.interp(z,[-.12,0,.08,.13,.16],[.085,.090,.110,.200,.235])-y-np.where((np.abs(x)>.045)&(y<.085)&(z<.03),.9,0)));s.b.mark('foot',ABOVE(lambda x,y,z:.028-y));s.b.mark('tail',ABOVE(lambda x,y,z:np.where(z<-.118,(-.124-z)+(y-.176)*-.15,-.1)));s.b.mark('tip',ABOVE(lambda x,y,z:np.where(y>.38,y-.440,-.1)));s.b.mark('inner',ABOVE(lambda x,y,z:np.where((y>.325)&(y<.436),.0125-np.abs(np.abs(x)-.0385)-np.where(z-(.106-(y-.300)*.27)<-.0005,.2,0),-.1)))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'tail' in g:return k*1.05,3
        if 'inner' in g:return C(0xf0b0a8)*k,255
        return (k*.62,0) if 'tip' in g else (k*1.03,1) if 'belly' in g or 'foot' in g else (k,0)
    return s.done(4400,paint)
def b_rat():
    s=Beast('b_rat',H=.095,front=.075,rear=-.085,neck=(0,.105,.066),head=(0,.114,.092),jaw=(0,.104,.112),ear=(.026,.140,.094),tail=[(0,.088,-.115),(0,.052,-.170),(0,.024,-.230),(0,.016,-.300),(0,.030,-.365)],fore=[(.028,.080,.052),(.036,.052,.044),(.033,.026,.060),(.033,.008,.066)],hind=[(.032,.088,-.056),(.045,.054,-.026),(.040,.028,-.074),(.040,.008,-.056)],blend=.016)
    s.trunk([('chest',(0,.088,.045),(.040,.043,.052)),('body',(0,.096,-.020),(.049,.054,.070)),('hip',(0,.095,-.068),(.052,.055,.052))],k=.035);s.b.group(.025).cap('neck',(0,.096,.060),(0,.112,.090),.035,.031,.02)
    s.b.group(.012).ell('head',(0,.118,.108),(.034,.031,.036),k=.015).cap('head',(0,.110,.135),(0,.103,.172),.021,.0095,.015);s.b.group(.004).cap('jaw',(0,.094,.118),(0,.093,.150),.012,.006,.01)
    s.b.group(.008).both(lambda x:(s.b.ell('earL' if x>0 else 'earR',(x*.036,.148,.092),(.023,.023,.007),R=RY(x*.35),k=.006),s.b.cut('earL' if x>0 else 'earR',(x*.038,.149,.101),(.0150,.0155,.007),R=RY(x*.35),k=.003)))
    RF=(.020,.013,.0080,.0075,.0092);RH=(.034,.019,.0085,.0080,.0098);s.limbs(RF,RH,k=.012,kg=.018,fs=1.15).claws(.0085,.0022,col=0xd8c8b0,rf=RF,rh=RH,fs=1.15);s.tail((.0140,.0105,.0085,.0066,.0030),k=.008)
    s.tufts([('chest',(0,.128,.030),(0,.150,.000),.014),('body',(0,.144,-.010),(0,.162,-.046),.015),('hip',(0,.145,-.055),(0,.155,-.094),.015)]+mir([('head',(.024,.106,.104),(.046,.092,.084),.012)]),k=.008,kg=.012)
    s.eyes((.0235,.1250,.1290),.0085,(.70,.32,.62),iris=0xc8302a,pup=.45).nose((0,.107,.1825),.0060,0xe88a8c)
    s.b.piece('head',lambda m:([m.box((.0050,.013,.003),lambda co,n,t:C(0xf0dc9a)*(.85+.2*n.y),.0008,M=TR(x*.0027,.0905,.1660)@RX(.2),zone=None) for x in(1,-1)],[[T2(m,[(x*.010,.106+q*.002,.166),(x*.034,.108+q*.007,.164),(x*.056,.103+q*.013,.150)],lambda u:.00055*(1.1-u),2,zone=None,paint=lambda co,n,t:C(0xe8e0d0),seg=4,ao=0) for q in(-1,0,1)] for x in(1,-1)]))
    s.b.mark('bare',ABOVE(lambda x,y,z:np.where(z<-.118,-.128-z+.004*np.sin(x*300),np.where(y<.024,.1,np.where((np.abs(x)>.020)&(y>.132)&(z>.092),z-.0955,-.1)))));s.b.mark('belly',ABOVE(lambda x,y,z:np.interp(z,[-.1,.05,.09,.13,.17],[.062,.062,.078,.100,.100])-y))
    def paint(p,n,g):
        k=SHD(p,n)
        if 'bare' in g:return C(0xe0938c)*k*(1-.12*(math.sin(p.z*520)>.3)*(p.z<-.13)),255
        return (k,1) if 'belly' in g else (k*(1-.15*sstep(.12,.15,p.y)),0)
    return s.done(4600,paint)
