# Everything that is not on four legs: things with eight, six or two, things with wings, walking trees, hydras and fires.
from b_quads import *
R3=lambda *r:r
def rig(name,B,blend=.03,**meta):b=Blob(name,B);b.blend=blend;b.meta=meta;return b
def sided(f):return [f(1,'L'),f(-1,'R')]
def lit_eye(m,p,r,z=3,sq=(1,1,1)):ball(m,1,lambda co,n,t:.95+.45*max(0,n.y),M=TR(*p)@Matrix.Diagonal((r*sq[0],r*sq[1],r*sq[2],1)),seg=12,rows=8,zone=z,ao=.3);ball(m,1,hexc(0xffffff),M=TR(p[0]+r*.25,p[1]+r*sq[1]*.55,p[2]+r*sq[2]*.62)@Matrix.Diagonal((r*.26,r*.22,r*.22,1)),seg=7,rows=5,zone=None,ao=0)
def bristles(m,L,col=0x1a1218):
    for a,d,l in L:a=V3(*a);d=V3(*d).normalized();m.tube([a-d*.004,a+d*l*.5,a+d*l],lambda u:.0042*(1-u)+.0004,4,lambda co,n,t:C(col)*(.8+.4*n.y),angle=60,zone=None,ao=0)
# legs: hip, knee, (ankle), foot. The upper bone runs hip to knee and the lower one from there on
def leggy(b,L,R,k=.03,kg=.03,band=None):
    b.group(kg);LG=b.meta.setdefault('legs',[])
    def one(x):
        sd='L' if x>0 else 'R'
        for i,P in enumerate(L):
            m=lambda q:(x*q[0],q[1],q[2]);u,l=f'l{i+1}{sd}',f'k{i+1}{sd}';b.cap(u,m(P[0]),m(P[1]),R[0],R[1],k)
            for j in range(1,len(P)-1):b.cap(l,m(P[j]),m(P[j+1]),R[j],R[j+1],k)
    b.both(one)
    for i,P in enumerate(L):
        for x,sd in((1,'L'),(-1,'R')):q=P[-1];LG.append([f'l{i+1}{sd}',f'k{i+1}{sd}',[x*q[0],q[1],q[2]],((i%2)+(0 if x>0 else 1))%2*.5])
def legbones(L,par='body'):
    B={}
    for i,P in enumerate(L):
        for x,sd in((1,'L'),(-1,'R')):B[f'l{i+1}{sd}']=(par,(x*P[0][0],P[0][1],P[0][2]));B[f'k{i+1}{sd}']=(f'l{i+1}{sd}',(x*P[1][0],P[1][1],P[1][2]))
    return B
def b_spider():
    L=[]
    for j,(yw,rk,ra,rf) in enumerate(((.98,.36,.66,.80),(.38,.36,.64,.76),(-.24,.36,.64,.76),(-.86,.40,.72,.88))):
        d=(math.cos(yw),math.sin(yw));h=(.105*d[0]+.02,.315,.125+.115*d[1]);L.append((h,(h[0]+rk*d[0]*.80,.600,h[2]+rk*d[1]*.80),(h[0]+ra*d[0]*.86,.235,h[2]+ra*d[1]*.86),(h[0]+rf*d[0]*.90,.010,h[2]+rf*d[1]*.90)))
    b=rig('b_spider',{'body':(None,(0,.320,.060)),'abd':('body',(0,.335,-.055)),'fangL':('body',(.045,.300,.290)),'fangR':('body',(-.045,.300,.290)),**legbones(L)},kind='crawl',hit='pounce')
    b.group(.03).ell('body',(0,.325,.115),(.150,.108,.180),k=.05).ell('body',(0,.355,.215),(.098,.085,.100),k=.05);b.group(.025).ell('abd',(0,.400,-.290),(.245,.222,.300),k=.05).ell('abd',(0,.345,-.560),(.060,.055,.070),k=.05).ell('abd',(0,.345,-.040),(.050,.045,.060),k=.03)
    leggy(b,L,(.044,.034,.022,.007),k=.02,kg=.03);b.group(.012).both(lambda x:b.ell('fangL' if x>0 else 'fangR',(x*.045,.285,.305),(.040,.058,.046),k=.02))
    sided(lambda x,s:b.piece('fang'+s,lambda m:claw(m,(x*.045,.245,.325),(-x*.10,-1,.25),.105,.0170,0xe8dcc0,V3(0,0,1),.35)));b.piece('body',lambda m:[lit_eye(m,(x*a,y,z),r) for x in(1,-1) for a,y,z,r in((.034,.372,.306),(.078,.382,.274),(.098,.352,.258),(.050,.420,.262)) for r in [.026 if a==.034 else .017]] if 0 else [lit_eye(m,(x*a,y,z),r) for x in(1,-1) for a,y,z,r in((.034,.372,.303,.0265),(.079,.380,.270,.0185),(.092,.342,.262,.0140),(.046,.418,.258,.0130))])
    rnd=random.Random(3);b.piece('abd',lambda m:bristles(m,[((.235*math.sin(a)*math.sin(v),.400+.215*math.cos(v),-.290+.290*math.cos(a)*math.sin(v)),(math.sin(a)*math.sin(v),math.cos(v)+.2,math.cos(a)*math.sin(v)-.5),rnd.uniform(.05,.085)) for a,v in[(rnd.uniform(0,TAU),rnd.uniform(.3,1.5)) for _ in range(34)]]))
    for i,P in enumerate(L):
        for x,s in((1,'L'),(-1,'R')):
            def f(m,P=P,x=x):
                Q=[V3(x*q[0],q[1],q[2]) for q in P]
                for a,c,n in((Q[1],Q[2],4),):
                    for t in range(n):p=a.lerp(c,(t+.6)/n);d=(c-a).normalized();o=d.orthogonal().normalized();bristles(m,[(p,o*math.cos(t*2.4)+d.cross(o)*math.sin(t*2.4)+d*.7,.055)])
            b.piece(f'k{i+1}{s}',f)
    b.mark('dia',lambda P:np.where((P[:,2]<-.10)&(P[:,1]>.40),.105*np.abs(np.cos(P[:,2]*13.5+.35))**.8*np.clip((P[:,1]-.44)*7,0,1)-np.abs(P[:,0]),-.1));b.mark('band',lambda P:np.where(np.abs(P[:,0])>.20,np.where(P[:,1]>.10,.035-np.abs(P[:,1]-.40),.06-P[:,1]),-.1)*np.where((P[:,2]<-.1)&(np.abs(P[:,0])<.27)&(P[:,1]>.2),-1,1))
    def paint(p,n,g):k=SHD(p,n,.66,1.16);return (k*1.02,2) if 'dia' in g else (k*1.0,1) if 'band' in g else (k,0)
    b.skin(5600);b.bake(paint);return b
def pincer(b,x,s,W,P,T1,T2,r,k=.02):              # wrist, palm, the fixed finger and the moving one
    m=lambda q:(x*q[0],q[1],q[2]);b.cap('c2'+s,m(W),m(P),r*.55,r,k).cap('c2'+s,m(P),m(T1),r*.72,r*.10,k*.7);b.cap('c3'+s,m((P[0],P[1]+r*.2,P[2]+r*.3)),m(T2),r*.46,r*.07,k*.35)
def b_scorpion():
    L=[]
    for j,yw in enumerate((.70,.18,-.34,-.84)):d=(math.cos(yw),math.sin(yw));h=(.110,.150,.150-.105*j);L.append((h,(h[0]+.215*d[0],.320,h[2]+.215*d[1]),(h[0]+.390*d[0],.120,h[2]+.390*d[1]),(h[0]+.480*d[0],.008,h[2]+.480*d[1])))
    T=[(0,.180,-.300),(0,.300,-.455),(0,.480,-.540),(0,.665,-.500),(0,.790,-.360),(0,.800,-.210)]
    B={'body':(None,(0,.165,0)),**legbones(L)};pr='body'
    for i,t in enumerate(T[:-1]):B[f't{i+1}']=(pr,t);pr=f't{i+1}'
    B['sting']=(pr,T[-1])
    for x,s in((1,'L'),(-1,'R')):B['c1'+s]=('body',(x*.110,.165,.230));B['c2'+s]=('c1'+s,(x*.300,.190,.360));B['c3'+s]=('c2'+s,(x*.285,.215,.510))
    b=rig('b_scorpion',B,kind='crawl',hit='sting');b.group(.03);[b.ell('body',(0,.168+.006*math.sin(i),.235-.088*i),(w,.075,.066),k=.018) for i,w in enumerate((.115,.150,.165,.165,.152,.128,.098))]
    b.group(.02);[(b.cap(f't{i+1}',T[i],T[i+1],r0,r1,k=.012),b.ell(f't{i+1}',tuple(lerp(T[i][q],T[i+1][q],.5) for q in range(3)),(r0*1.22,r0*1.22,r0*1.32),k=.012)) for i,(r0,r1) in enumerate(((.060,.048),(.055,.045),(.050,.042),(.046,.038),(.042,.034)))];b.ell('sting',(0,.785,-.165),(.058,.062,.070),k=.02)
    leggy(b,L,(.032,.026,.017,.006),k=.015,kg=.02);b.group(.02).both(lambda x:(b.cap('c1'+('L' if x>0 else 'R'),(x*.110,.165,.230),(x*.300,.190,.360),.038,.046,.02),pincer(b,x,'L' if x>0 else 'R',(.300,.190,.360),(.290,.200,.490),(.330,.190,.690),(.215,.205,.670),.085)))
    b.piece('sting',lambda m:claw(m,(0,.760,-.110),(0,-.55,.85),.150,.0240,0x2a1a14,V3(0,1,0),.9));b.piece('body',lambda m:([lit_eye(m,(x*.030,.236,.225),.0150) for x in(1,-1)],[claw(m,(x*.032,.140,.290),(-x*.15,-.15,1),.055,.0120,0x3a241a) for x in(1,-1)]))
    b.mark('seam',lambda P:np.where((P[:,1]>.14)&(np.abs(P[:,0])<.20)&(P[:,2]>-.36)&(P[:,2]<.24),.0085-np.abs(((P[:,2]-.191)%.088)-.0),-.1));b.mark('tip',lambda P:np.maximum(np.where((P[:,2]>.55),P[:,2]-.600,-.1),np.where(np.abs(P[:,0])>.24,.060-P[:,1],-.1)));b.mark('belly',lambda P:.118-P[:,1]-np.where(np.abs(P[:,0])>.16,.5,0))
    def paint(p,n,g):k=SHD(p,n,.66,1.16);return (k*.50,0) if 'seam' in g or 'tip' in g else (k*1.02,1) if 'belly' in g else (k,0)
    b.skin(6200,blend=.03);b.bake(paint);return b
def _crab(name,rock):
    L=[]
    for j,yw in enumerate((.62,.12,-.36,-.86)):d=(math.cos(yw),math.sin(yw));h=(.230-.02*abs(j-1),.205,.120-.095*j);L.append((h,(h[0]+.190*d[0],.330,h[2]+.190*d[1]),(h[0]+.330*d[0],.120,h[2]+.330*d[1]),(h[0]+.385*d[0],.006,h[2]+.385*d[1])))
    B={'body':(None,(0,.235,0)),**legbones(L)}
    for x,s in((1,'L'),(-1,'R')):B['c1'+s]=('body',(x*.240,.225,.190));B['c2'+s]=('c1'+s,(x*.400,.260,.300));B['c3'+s]=('c2'+s,(x*.345,.300,.430));B['eye'+s]=('body',(x*.085,.300,.215))
    b=rig(name,B,kind='crawl',hit='claw')
    if not rock:
        b.group(.03).ell('body',(0,.250,-.010),(.350,.118,.262),k=.05).ell('body',(0,.285,-.040),(.265,.112,.195),k=.06).ell('body',(0,.215,.120),(.255,.078,.150),k=.04);b.both(lambda x:[b.cap('body',(x*(.225+.030*i),.262,.175-.070*i),(x*(.300+.030*i),.272,.225-.070*i),.030,.008,.02) for i in(0,1,2)])
    else:
        rnd=random.Random(8);b.group(.03).ell('body',(0,.245,-.010),(.330,.130,.262),k=.04)
        for i in range(15):a=i*2.399;r=.25*math.sqrt((i+.4)/15);b.ell('body',(r*1.10*math.sin(a),.325+.080*(1-(r/.25)**2)+rnd.uniform(-.01,.02),-.030+r*.88*math.cos(a)),(rnd.uniform(.062,.088),rnd.uniform(.055,.095),rnd.uniform(.060,.082)),R=RZ(rnd.uniform(-.5,.5))@RX(rnd.uniform(-.5,.5)),k=.006)
    leggy(b,L,(.040,.032,.023,.007) if not rock else (.050,.044,.032,.012),k=.015,kg=.025);b.group(.02).both(lambda x:(b.cap('c1'+('L' if x>0 else 'R'),(x*.240,.225,.190),(x*.400,.260,.300),.044,.054,.02),pincer(b,x,'L' if x>0 else 'R',(.400,.260,.300),(.360,.285,.420),(.370,.300,.640),(.235,.315,.590),.100 if x>0 else .085)))
    b.group(.008).both(lambda x:b.cap('eye'+('L' if x>0 else 'R'),(x*.085,.290,.205),(x*.092,.385,.235),.020,.015,.01));sided(lambda x,s:b.piece('eye'+s,lambda m:(eye(m,(x*.092,.400,.245),.030,(x*.15,.10,1),iris=0x2a1a12 if not rock else 0xffc040,pup=.6 if not rock else .30,rim=0x120c0c if not rock else 0xff7a20))))
    b.piece('body',lambda m:[[T2(m,[(x*(.022+.022*i),.215,.262),(x*(.024+.024*i),.190,.285),(x*(.018+.020*i),.158,.280)],lambda u:.0095*(1-.5*u),2,zone=1) for i in(0,1,2)] for x in(1,-1)])
    if not rock:
        b.mark('belly',lambda P:.186-P[:,1]-np.where((np.abs(P[:,0])>.300)|(P[:,2]>.27),.5,0));b.mark('tip',lambda P:np.maximum(np.where((P[:,2]>.44),P[:,2]-.535,-.1),np.where(np.abs(P[:,0])>.38,.060-P[:,1],-.1)));b.mark('shade',lambda P:np.where((P[:,1]>.30)&(P[:,2]<.17),.017-np.abs(np.hypot(P[:,0]*.75,P[:,2]+.04)-.118)-.02*np.sin(np.arctan2(P[:,0],P[:,2])*7)*.5,-.1))
        paint=lambda p,n,g:(SHD(p,n)*1.02,1) if 'belly' in g else (SHD(p,n)*.42,0) if 'tip' in g else (SHD(p,n)*.72,0) if 'shade' in g else (SHD(p,n),0)
        b.skin(6000).scatter if 0 else b.skin(6000);b.decals([(q,blot(random.Random(i).uniform(.012,.020),7,.15,i),lambda p,n:SHD(p,n)*1.30,0,.0022) for i,(q,n) in enumerate(b.scatter(26,.060,lambda q,n:q[1]>.30 and n[1]>.45 and q[2]<.18))])
    else:
        core=[q for q in b.gr[1]['p'][1:]] if len(b.gr)>1 else []
        def seam(P):
            D=np.sort(np.stack([b.prim(q,P) for q in core],0),0);return np.where((P[:,1]>.20)&(np.abs(P[:,0])<.36),.013-(D[1]-D[0]),-.1)
        b.mark('glow',seam);b.mark('tip',lambda P:np.maximum(np.where((P[:,2]>.44),P[:,2]-.500,-.1),np.where(np.abs(P[:,0])>.38,.085-P[:,1],-.1)));b.mark('belly',lambda P:.190-P[:,1]-np.where((np.abs(P[:,0])>.300)|(P[:,2]>.27),.5,0))
        paint=lambda p,n,g:(C(0xffb040)*(.85+.25*n.y),255) if 'glow' in g else (lerp(C(0xff5a18),C(0xffc860),sstep(-.6,.8,n.y)),255) if 'tip' in g else (SHD(p,n)*.8,1) if 'belly' in g else (SHD(p,n,.62,1.16),0)
        b.skin(6200)
    b.bake(paint);return b
def b_crab():return _crab('b_crab',0)
def b_magma():return _crab('b_magma',1)
def b_wasp():
    B={'body':(None,(0,1.0,0)),'head':('body',(0,1.020,.105)),'abd':('body',(0,.985,-.095)),'abd2':('abd',(0,.930,-.265))}
    for x,s in((1,'L'),(-1,'R')):B['w1'+s]=('body',(x*.055,1.085,.010));B['w2'+s]=('body',(x*.052,1.075,-.050));B['g1'+s]=('body',(x*.050,.925,.055));B['g2'+s]=('body',(x*.055,.925,-.010));B['g3'+s]=('body',(x*.050,.930,-.065))
    b=rig('b_wasp',B,blend=.02,kind='wasp');b.group(.02).ell('body',(0,1.000,0),(.105,.098,.120),k=.03).ell('body',(0,1.055,-.010),(.078,.062,.085),k=.03);b.group(.012).ell('head',(0,1.025,.160),(.088,.080,.066),k=.02).ell('head',(0,.985,.185),(.050,.038,.036),k=.02)
    b.group(.012).cap('abd',(0,.990,-.085),(0,.985,-.140),.026,.034,.015).ell('abd',(0,.955,-.215),(.108,.106,.108),k=.03).ell('abd2',(0,.900,-.330),(.092,.092,.115),k=.03).cap('abd2',(0,.860,-.420),(0,.825,-.480),.040,.012,.02)
    b.group(.010).tuft=0;b.group(.012).both(lambda x:[b.cap('body',(x*.05,1.04,z),(x*.125,1.085,z-.02),.030,.006,.012) for z in(.050,.0,-.05)]) if 0 else b.group(.012)
    for x,s in((1,'L'),(-1,'R')):
        for bn,L,wd,a,z in(('w1'+s,.400,.110,.10,.010),('w2'+s,.270,.085,-.35,-.050)):
            def f(m,x=x,L=L,wd=wd,a=a,z=z):
                n=12;P=[(L*(.02+.98*(.5-.5*math.cos(math.pi*i/n))),wd*math.sin(math.pi*i/n)**.7*(.55+.6*i/n)) for i in range(n+1)];Q=P+[(u,-w*.55) for u,w in P[::-1][1:-1]];rot=lambda u,w:V3(x*(.055+u*math.cos(a)+w*math.sin(a)*.6),1.085+u*.20,z-u*math.sin(-a)*1.0+w*math.cos(a)-u*.16)
                V=[rot(u,w) for u,w in Q];c=rot(L*.5,0);m.mesh([c]+V,[(0,1+i,1+(i+1)%len(V)) for i in range(len(V))]+[(0,1+(i+1)%len(V),1+i) for i in range(len(V))] if 0 else [(0,1+i,1+(i+1)%len(V)) for i in range(len(V))],lambda co,n,t:C(0xe4f4ff)*(.92+.1*abs(n.y)),angle=180,zone=None,ao=0);m.mesh([c-V3(0,.002,0)]+[v-V3(0,.002,0) for v in V],[(0,1+(i+1)%len(V),1+i) for i in range(len(V))],lambda co,n,t:C(0xc4dcec),angle=180,zone=None,ao=0)
                for u0,w0,u1,w1 in((.02,0,.95,.02),(.25,.01,.80,.55),(.45,.0,.75,-.35)):T2(m,[rot(L*u0,wd*w0)+V3(0,.003,0),rot(L*(u0+u1)/2,wd*(w0+w1)/2)+V3(0,.003,0),rot(L*u1,wd*w1)+V3(0,.003,0)],.0022,1,zone=None,paint=lambda co,n,t:C(0x5a4a3a),seg=4,ao=0)
            b.piece(bn,f)
        for bn,z,q in(('g1'+s,.055,.10),('g2'+s,-.010,.0),('g3'+s,-.065,-.10)):b.piece(bn,lambda m,x=x,z=z,q=q:T2(m,[(x*.050,.925,z),(x*.115,.885,z+q*.5),(x*.125,.800,z+q*.6),(x*.112,.735,z+q*.4),(x*.120,.700,z+q*.7)],lambda u:.0115*(1-.65*u),3,zone=1))
    b.piece('head',lambda m:[(eye(m,(x*.062,1.040,.190),.044,(x*.72,.18,.66),iris=0x3a1418,pup=.35,rim=0x1a0c10),T2(m,[(x*.026,1.090,.195),(x*.050,1.170,.225),(x*.085,1.205,.290),(x*.105,1.190,.335)],lambda u:.0085*(1-.3*u),3,zone=1),claw(m,(x*.030,.965,.210),(-x*.35,-.45,.8),.060,.0110,0x2a1a10)) for x in(1,-1)])
    b.piece('abd2',lambda m:claw(m,(0,.832,-.470),(0,-.45,-.9),.150,.0150,0x1a120e,V3(0,1,0),.10));b.mark('band',lambda P:np.where(P[:,2]<-.13,np.sin((P[:,2]*.93+(P[:,1]-.95)*.30)*66+.5)-.05,-.1));b.mark('fur',lambda P:np.where(P[:,2]>-.12,np.where(P[:,2]<.105,(P[:,1]-1.010)+.01*np.sin(P[:,0]*80),-.1),-.1))
    def paint(p,n,g):k=SHD(p,n,.72,1.16);return (k,1) if 'band' in g else (k*1.1,2) if 'fur' in g else (k,0) if p.z>.09 or p.z<-.13 else (k,1)
    b.skin(4200);b.bake(paint);return b
# ------------------------------------------------------------------ birds
def feather(m,a,d,L,w,col,up=V3(0,1,0),bend=.12,zone=None,th=.003):          # one flat feather from a, along d
    a=V3(*a);d=V3(*d).normalized();s=d.cross(up).normalized();u=s.cross(d).normalized();n=7;R=[]
    for i in range(n+1):t=i/n;q=w*(math.sin(math.pi*min(1,.10+t*.90))**.55)*(1-.25*t);c=a+d*L*t-u*bend*L*t*t;R.append([c-s*q,c+u*th,c+s*q,c-u*th])
    m.loft(R,(lambda co,nn,t:C(col)*(.70+.42*(.5+.5*nn.y))) if zone is None else (lambda co,nn,t:SHD(co,nn)),zone=zone,angle=40)
def b_hen():
    B={'body':(None,(0,.205,0)),'neck':('body',(0,.255,.070)),'head':('neck',(0,.365,.105)),'jaw':('head',(0,.375,.145)),'tail':('body',(0,.255,-.115))}
    for x,s in((1,'L'),(-1,'R')):B['w1'+s]=('body',(x*.092,.260,.040));B['l1'+s]=('body',(x*.045,.150,-.005));B['l2'+s]=('l1'+s,(x*.050,.090,.020));B['l3'+s]=('l2'+s,(x*.050,.022,-.005))
    b=rig('b_hen',B,blend=.025,kind='bird',peck=1,walk=[[f'l1{s}',f'l2{s}',f'l3{s}',[x*.050,0,.012]] for x,s in((1,'L'),(-1,'R'))])
    b.group(.04).ell('body',(0,.215,.010),(.100,.098,.130),k=.05).ell('body',(0,.200,.070),(.085,.090,.080),k=.05).cap('neck',(0,.250,.080),(0,.360,.105),.066,.040,.04).ell('head',(0,.388,.112),(.043,.044,.047),k=.03).ell('body',(0,.250,-.090),(.070,.070,.070),k=.05)
    b.group(.012).both(lambda x:(b.ell('w1'+('L' if x>0 else 'R'),(x*.096,.225,-.010),(.022,.062,.098),k=.01),[b.cap('w1'+('L' if x>0 else 'R'),(x*.100,.225-.022*i,-.060),(x*.094,.212-.030*i,-.135+.020*i),.020,.006,.008) for i in(0,1,2)]))
    b.group(.02).both(lambda x:b.cap('l1'+('L' if x>0 else 'R'),(x*.045,.165,-.005),(x*.050,.105,.014),.040,.022,.02))
    def tl(m):
        for i,(a,L) in enumerate(((-.62,.105),(-.36,.135),(-.12,.155),(.12,.155),(.36,.135),(.62,.105))):feather(m,(.020*math.sin(a*2),.265,-.110),(math.sin(a)*.75,.95,-.62),L,.024,0,V3(0,.3,1),.30,zone=0)
    b.piece('tail',tl)
    def hd(m):
        for i,(z,y,r) in enumerate(((.142,.436,.014),(.118,.447,.018),(.090,.440,.017),(.066,.424,.013))):ball(m,1,lambda co,n,t:C(0xe03028)*(.70+.5*(.5+.5*n.y)),M=TR(0,y,z)@Matrix.Diagonal((r*.42,r*1.15,r,1)),seg=12,rows=8,zone=None)
        m.loft([[V3(w*math.sin(a),y+h*math.cos(a),z) for a in[TAU*j/10 for j in range(10)]] for z,y,w,h in((.146,.388,.019,.015),(.170,.384,.013,.010),(.196,.374,.003,.003))],lambda co,n,t:C(0xf0a828)*(.75+.4*(.5+.5*n.y)),angle=50,zone=None)
        for x in(1,-1):eye(m,(x*.036,.398,.128),.0125,(x*.92,.10,.36),iris=0xe08a20,pup=.55);ball(m,1,lambda co,n,t:C(0xd82c28)*(.75+.4*(.5+.5*n.y)),M=TR(x*.010,.345,.148)@Matrix.Diagonal((.0095,.021,.0105,1)),seg=10,rows=7,zone=None)
    b.piece('head',hd);b.piece('jaw',lambda m:m.loft([[V3(w*math.sin(a),y+h*math.cos(a),z) for a in[TAU*j/8 for j in range(8)]] for z,y,w,h in((.146,.372,.014,.008),(.168,.369,.009,.006),(.186,.366,.002,.002))],lambda co,n,t:C(0xd08a1c)*(.75+.4*(.5+.5*n.y)),angle=50,zone=None))
    YL=lambda co,n,t:C(0xe8a020)*(.72+.45*(.5+.5*n.y))
    for x,s in((1,'L'),(-1,'R')):
        b.piece('l2'+s,lambda m,x=x:T2(m,[(x*.050,.108,.016),(x*.050,.060,.008),(x*.050,.018,-.005)],.0085,2,zone=None,paint=YL,seg=7));b.piece('l3'+s,lambda m,x=x:[(T2(m,[(x*.050,.018,-.005),(x*.050+a*.030,.010,.022+z),(x*.050+a*.052,.006,.050+z)],lambda u:.0078*(1-.5*u),2,zone=None,paint=YL,seg=6),claw(m,(x*.050+a*.052,.006,.050+z),(a*.6,-.2,1),.014,.0042,0x6a4a20)) for a,z in((-.62,-.004),(0,.008),(.62,-.004))]+[T2(m,[(x*.050,.016,-.006),(x*.050,.010,-.024),(x*.050,.006,-.038)],.0055,1,zone=None,paint=YL,seg=6)])
    b.mark('hack',lambda P:np.where((P[:,1]>.225)&(P[:,2]>.0)&(np.abs(P[:,0])<.090),(P[:,1]-.285)+.012*np.sin(np.arctan2(P[:,0],P[:,2]-.08)*9),-.1));b.mark('wing',lambda P:np.where((np.abs(P[:,0])>.074)&(P[:,2]<.09),.022-np.min([b.prim(q,P) for q in b.gr[1]['p'] if q[0] in 'ce'],0),-.1))
    def paint(p,n,g):k=SHD(p,n,.76,1.12);return (k*.90,1) if 'hack' in g else (k*.86,0) if 'wing' in g else (k,0)
    b.skin(3000);b.bake(paint);return b
def b_crow():
    # modelled with its wings out; on the ground they fold
    B={'body':(None,(0,.215,0)),'neck':('body',(0,.265,.075)),'head':('neck',(0,.330,.115)),'jaw':('head',(0,.330,.155)),'tail':('body',(0,.215,-.110))}
    for x,s in((1,'L'),(-1,'R')):B['w1'+s]=('body',(x*.060,.265,.045));B['w2'+s]=('w1'+s,(x*.210,.285,.055));B['l1'+s]=('body',(x*.035,.165,-.005));B['l2'+s]=('l1'+s,(x*.038,.105,.022));B['l3'+s]=('l2'+s,(x*.038,.022,-.004))
    b=rig('b_crow',B,blend=.025,kind='bird',fold=1,peck=1,walk=[[f'l1{s}',f'l2{s}',f'l3{s}',[x*.038,0,.012]] for x,s in((1,'L'),(-1,'R'))])
    b.group(.03).ell('body',(0,.222,.020),(.076,.078,.110),k=.05).cap('body',(0,.225,-.040),(0,.212,-.120),.062,.028,.05).cap('neck',(0,.262,.075),(0,.328,.110),.052,.042,.03).ell('head',(0,.345,.125),(.044,.041,.050),k=.03)
    b.group(.015).both(lambda x:(b.cap('w1'+('L' if x>0 else 'R'),(x*.060,.265,.045),(x*.210,.285,.055),.022,.014,.015),b.cap('w2'+('L' if x>0 else 'R'),(x*.210,.285,.055),(x*.330,.285,.030),.014,.006,.01)));b.group(.015).both(lambda x:b.cap('l1'+('L' if x>0 else 'R'),(x*.035,.175,-.005),(x*.038,.112,.018),.030,.015,.015))
    BK=0x26262e
    for x,s in((1,'L'),(-1,'R')):
        b.piece('w1'+s,lambda m,x=x:[feather(m,(x*(.075+.030*i),.268+.004*i,.045),(x*.10,-.02,-1),.150+.012*i,.024,BK,bend=.06,zone=0) for i in range(5)]);b.piece('w2'+s,lambda m,x=x:[feather(m,(x*(.215+.020*i),.284,.052-.004*i),(x*(.12+.21*i),-.02,-1+.13*i),.190+.012*i,.022,BK,bend=.05,zone=0) for i in range(7)])
        GR=lambda co,n,t:C(0x3a3a42)*(.75+.5*(.5+.5*n.y));b.piece('l2'+s,lambda m,x=x:T2(m,[(x*.038,.115,.018),(x*.038,.065,.010),(x*.038,.018,-.004)],.0060,2,zone=None,paint=GR,seg=6));b.piece('l3'+s,lambda m,x=x:[claw(m,(x*.038,.012,-.004),(a,-.10,z),.050,.0052,0x3a3a42,hook=.25) for a,z in((-.55,1),(0,1),(.55,1),(0,-1))])
    b.piece('tail',lambda m:[feather(m,(.010*i,.216,-.105),(.17*i,-.08,-1),.150-.010*abs(i),.022,BK,bend=.04,zone=0) for i in(-2,-1,0,1,2)])
    def hd(m):
        m.loft([[V3(w*math.sin(a),y+h*math.cos(a),z) for a in[TAU*j/10 for j in range(10)]] for z,y,w,h in((.160,.342,.019,.018),(.195,.340,.014,.014),(.228,.330,.008,.009),(.250,.316,.002,.003))],lambda co,n,t:C(0x3c3c46)*(.75+.5*(.5+.5*n.y)),angle=50,zone=None);[eye(m,(x*.036,.356,.146),.0118,(x*.90,.12,.40),iris=0xf0e8d0,pup=.62) for x in(1,-1)]
    b.piece('head',hd);b.piece('jaw',lambda m:m.loft([[V3(w*math.sin(a),y+h*math.cos(a),z) for a in[TAU*j/8 for j in range(8)]] for z,y,w,h in((.160,.324,.014,.008),(.200,.322,.009,.007),(.232,.316,.002,.003))],lambda co,n,t:C(0x30303a)*(.75+.5*(.5+.5*n.y)),angle=50,zone=None))
    b.mark('sheen',lambda P:np.where((P[:,1]>.235)&(P[:,2]>-.02),.010-np.abs(np.sin(P[:,2]*46+np.abs(P[:,0])*26))*.03,-.1))
    b.skin(2600);b.bake(lambda p,n,g:(SHD(p,n,.7,1.3)*(1.35 if 'sheen' in g else 1),0));return b
# ------------------------------------------------------------------ trees that walk
BARK=lambda p,n,a=.62,k=1.14:SHD(p,n,a,k)*(1-.16*(math.sin(math.atan2(p.x,p.z)*9+noise(p,6)*3)>.62))
def leafy(b,bn,L,k=.02):
    b.group(.01)
    for x,y,z,r in L:b.ell(bn,(x,y,z),(r,r*.86,r),k=k)
    return b.cur
def b_sapling():
    B={'body':(None,(0,.500,0)),'mid':('body',(0,.780,0)),'head':('mid',(0,1.080,0))}
    for x,s in((1,'L'),(-1,'R')):B['a1'+s]=('mid',(x*.085,1.000,0));B['a2'+s]=('a1'+s,(x*.300,1.090,.030));B['l1'+s]=('body',(x*.075,.480,0));B['l2'+s]=('l1'+s,(x*.120,.250,.035));B['l3'+s]=('l2'+s,(x*.120,.050,0))
    b=rig('b_sapling',B,blend=.05,kind='tree',walk=[[f'l1{s}',f'l2{s}',f'l3{s}',[x*.120,0,.02]] for x,s in((1,'L'),(-1,'R'))])
    b.group(.05).cap('body',(0,.460,0),(0,.760,0),.118,.094,.06).cap('mid',(0,.760,0),(0,1.080,0),.094,.078,.05).ell('mid',(0,.955,.075),(.030,.024,.034),k=.03).both(lambda x:(b.cap('l1'+('L' if x>0 else 'R'),(x*.070,.480,0),(x*.120,.250,.035),.068,.046,.04),b.cap('l2'+('L' if x>0 else 'R'),(x*.120,.250,.035),(x*.120,.050,0),.046,.036,.03),[b.cap('l3'+('L' if x>0 else 'R'),(x*.120,.040,0),(x*(.120+.11*math.sin(a)),.016,.11*math.cos(a)),.030,.008,.02) for a in(-.5,.35,1.2,2.6,3.9)]))
    b.group(.04).both(lambda x:(b.chain(['a1'+('L' if x>0 else 'R')]*2,[(x*.070,1.000,0),(x*.190,1.030,.020),(x*.300,1.090,.030)],[.046,.036,.030],.03),b.chain(['a2'+('L' if x>0 else 'R')]*2,[(x*.300,1.090,.030),(x*.400,1.160,.060),(x*.470,1.270,.070)],[.030,.024,.016],.02),b.cap('a2'+('L' if x>0 else 'R'),(x*.390,1.150,.055),(x*.500,1.130,.120),.018,.007,.015),b.cap('a2'+('L' if x>0 else 'R'),(x*.420,1.180,.060),(x*.540,1.215,.060),.016,.006,.015)))
    b.group(.02).cap('mid',(.05,.900,-.05),(.175,.960,-.130),.022,.008,.02).cap('body',(-.06,.640,-.06),(-.165,.700,-.115),.020,.007,.02)
    lf=[leafy(b,'head',[(0,1.330,0,.215),(.180,1.250,.040,.150),(-.180,1.260,-.020,.155),(0,1.230,.165,.135),(.040,1.250,-.170,.145),(.080,1.480,-.020,.150),(-.090,1.460,.050,.145),(.120,1.370,.130,.115),(-.140,1.360,.120,.110)]),leafy(b,'a2L',[(.480,1.300,.070,.085),(.545,1.240,.070,.060),(.440,1.360,.040,.058)]),leafy(b,'a2R',[(-.480,1.300,.070,.085),(-.545,1.240,.070,.060),(-.440,1.360,.040,.058)]),leafy(b,'mid',[(.190,.970,-.140,.045)]),leafy(b,'body',[(-.180,.710,-.125,.040)])]
    LP=[q for g in lf for q in g['p'] if q[0] in 'ce'];b.mark('leaf',lambda P:.026-np.min([b.prim(q,P) for q in LP],0));b.mark('eye',lambda P:np.where(P[:,2]>.03,np.maximum(1-np.sqrt(((np.abs(P[:,0])-.040)/.026)**2+((P[:,1]-1.000-(np.abs(P[:,0])-.040)*.35)/.030)**2),1-np.sqrt((P[:,0]/.052)**2+((P[:,1]-.875+(np.abs(P[:,0])/.052)**2*.016)/.026)**2))*.03,-.1))
    b.piece('mid',lambda m:[lit_eye(m,(x*.040,.998,.080),.0125) for x in(1,-1)])
    def paint(p,n,g):
        if 'leaf' in g:v=SHD(p,n,.70,1.10);return (v,1) if n.y<.25 else (v,2)
        return (C(0x1a100a),255) if 'eye' in g else (BARK(p,n),0)
    b.skin(6400,sym=False);b.bake(paint);return b
def b_treant():
    B={'body':(None,(0,.560,0)),'mid':('body',(0,.850,0)),'head':('mid',(0,1.180,.040)),'jaw':('head',(0,1.170,.120))}
    for x,s in((1,'L'),(-1,'R')):B['a1'+s]=('mid',(x*.200,1.110,0));B['a2'+s]=('a1'+s,(x*.400,.840,.060));B['l1'+s]=('body',(x*.110,.520,0));B['l2'+s]=('l1'+s,(x*.165,.280,.040));B['l3'+s]=('l2'+s,(x*.165,.070,0))
    b=rig('b_treant',B,blend=.06,kind='tree',heavy=1,walk=[[f'l1{s}',f'l2{s}',f'l3{s}',[x*.165,0,.03]] for x,s in((1,'L'),(-1,'R'))])
    b.group(.06).cap('body',(0,.520,0),(0,.820,0),.170,.165,.08).cap('mid',(0,.820,0),(0,1.120,.010),.170,.150,.08).both(lambda x:b.ell('mid',(x*.150,1.110,0),(.110,.095,.105),k=.06));b.group(.05).cap('head',(0,1.180,.040),(0,1.330,.030),.120,.085,.05).ell('head',(0,1.215,.165),(.030,.052,.040),k=.03).both(lambda x:b.ell('head',(x*.055,1.285,.135),(.052,.022,.036),k=.03))
    b.group(.012).ell('jaw',(0,1.120,.110),(.080,.034,.062),k=.03);BE=[]
    for i,(x,L) in enumerate(((-.070,.22),(-.042,.30),(-.014,.36),(.014,.37),(.042,.31),(.070,.23))):b.cap('jaw',(x,1.125,.135),(x*1.15,1.120-L*.55,.165),.026,.020,.012).cap('jaw',(x*1.15,1.120-L*.55,.165),(x*1.05,1.120-L,.150),.020,.004,.012);BE+=b.cur['p'][-2:]
    b.group(.05).both(lambda x:(b.chain(['a1'+('L' if x>0 else 'R')]*2,[(x*.200,1.110,0),(x*.330,1.000,.020),(x*.400,.840,.060)],[.082,.070,.058],.04),b.chain(['a2'+('L' if x>0 else 'R')]*2,[(x*.400,.840,.060),(x*.430,.680,.110),(x*.430,.540,.150)],[.058,.066,.062],.04),[b.cap('a2'+('L' if x>0 else 'R'),(x*(.430+.034*i),.520,.155),(x*(.440+.052*i),.400-.02*(i==0),.190),.026,.010,.02) for i in(-1,0,1)],b.cap('a2'+('L' if x>0 else 'R'),(x*.390,.560,.160),(x*.350,.480,.215),.022,.009,.02)))
    b.group(.05).both(lambda x:(b.cap('l1'+('L' if x>0 else 'R'),(x*.110,.520,0),(x*.165,.280,.040),.105,.080,.05),b.cap('l2'+('L' if x>0 else 'R'),(x*.165,.280,.040),(x*.165,.070,0),.080,.068,.04),[b.cap('l3'+('L' if x>0 else 'R'),(x*.165,.060,0),(x*(.165+.17*math.sin(a)),.022,.17*math.cos(a)),.052,.012,.03) for a in(-.55,.15,.85,2.4,3.8)]))
    AN=[]
    b.group(.03).both(lambda x:[b.cap('head',(x*.055,1.370,.010),(x*.170,1.520,-.010),.034,.022,.02),b.cap('head',(x*.170,1.520,-.010),(x*.165,1.680,.020),.022,.008,.02),b.cap('head',(x*.135,1.475,0),(x*.290,1.560,.040),.020,.007,.02),b.cap('mid',(x*.185,1.170,-.060),(x*.290,1.330,-.120),.030,.010,.02)])
    lf=[leafy(b,'mid',[(x*a,y,z,r) for x in(1,-1) for a,y,z,r in((.190,1.200,-.030,.090),(.270,1.160,.020,.070),(.120,1.215,-.110,.085),(.300,1.350,-.130,.062))]),leafy(b,'head',[(0,1.420,-.020,.070)]+[(x*a,y,z,r) for x in(1,-1) for a,y,z,r in((.090,1.410,-.060,.060),(.165,1.690,.020,.060),(.300,1.570,.045,.062),(.210,1.545,-.020,.050))])]+[leafy(b,'a2'+s,[(x*.470,.700,.060,.060),(x*.455,.760,.050,.050)]) for x,s in((1,'L'),(-1,'R'))]
    LP=[q for g in lf for q in g['p'] if q[0] in 'ce'];b.mark('leaf',lambda P:.010-np.min([b.prim(q,P) for q in LP],0));b.mark('moss',lambda P:np.maximum(.004-np.min([b.prim(q,P) for q in BE],0),np.where((P[:,1]>.30)&(P[:,1]<.60)&(np.abs(P[:,0])<.23),.02*np.sin(P[:,0]*30+P[:,2]*17)+.02*np.sin(P[:,1]*24)-.018,-.1)));b.mark('eye',lambda P:np.where((P[:,2]>.08)&(P[:,1]>1.20),(1-np.sqrt(((np.abs(P[:,0])-.056)/.034)**2+((P[:,1]-1.252)/.024)**2))*.03,-.1))
    b.piece('head',lambda m:[lit_eye(m,(x*.056,1.252,.132),.0165) for x in(1,-1)])
    def paint(p,n,g):
        if 'leaf' in g:v=SHD(p,n,.70,1.10);return (v,1) if n.y<.25 else (v,2)
        if 'moss' in g:return SHD(p,n,.66,1.02),1
        return (C(0x140c08),255) if 'eye' in g else (BARK(p,n),0)
    b.skin(7400);b.bake(paint);return b
# ------------------------------------------------------------------ the hydra, and one of its heads on its own
SCALE=lambda p,n:SHD(p,n,.64,1.14)*(1-.13*((math.sin(p.y*74+math.sin(math.atan2(p.x,p.z)*6)*1.2)>.55)))
def drake(b,pre,P,k0=1.0,z=0):                     # a neck along P with a head on its end; bones pre1..n, preH, preJ
    n=len(P);R=[lerp(.085,.052,i/(n-1))*k0 for i in range(n)]
    for i in range(n-1):b.cap(f'{pre}{i+1}',P[i],P[i+1],R[i],R[i+1],.04)
    H=V3(*P[-1]);d=(H-V3(*P[-2]));f=V3(d.x*.5,min(-.05,d.y*.1-.05)*.0-.12,abs(d.z)*.4+.42).normalized() if 0 else V3(d.x*.8,-.10,1).normalized();s=k0;p=lambda a,u=0,x=0:tuple(H+f*a*s+V3(0,u*s,0)+V3(x*s,0,0))
    b.ell(pre+'H',p(.030,.018),(.066*s,.054*s,.080*s),k=.03).cap(pre+'H',p(.080,.012),p(.190,.0),.044*s,.032*s,.03);[b.cap(pre+'H',p(-.01,.045,x*.040),p(-.150,.115,x*.075),.018*s,.004*s,.015) for x in(1,-1)];[b.cap(pre+'H',p(.070,.052,x*.036),p(.020,.066,x*.052),.018*s,.010*s,.015) for x in(1,-1)]
    return H,f,p,s
def drake_jaw(b,pre,H,f,p,s):b.cap(pre+'J',p(.055,-.040),p(.175,-.040),.032*s,.021*s,.02)
def drake_face(b,pre,p,s):
    b.piece(pre+'H',lambda m:([lit_eye(m,p(.105,.036,x*.043),.0150*s) for x in(1,-1)],[tooth(m,p(a,-.022,x*w),(0,-1,.1),.028*s,.0060*s) for x in(1,-1) for a,w in((.200,.016),(.165,.028),(.130,.032))],[ball(m,1,hexc(0x140808),M=TR(*p(.214,.014,x*.014))@Matrix.Diagonal((.005*s,.004*s,.004*s,1)),seg=6,rows=4,zone=None,ao=0) for x in(1,-1)]));b.piece(pre+'J',lambda m:[tooth(m,p(a,-.028,x*w),(0,1,.1),.022*s,.0050*s) for x in(1,-1) for a,w in((.180,.014),(.145,.022))])
def spines(b,bn,P,r,h,k=.012):
    for i in range(len(P)-1):
        a,c=V3(*P[i]),V3(*P[i+1])
        for t in(.25,.75):
            q=a.lerp(c,t);d=(c-a).normalized();o=(V3(0,0,-1)-d*V3(0,0,-1).dot(d));o=(o if o.length>.2 else V3(0,1,0)).normalized();b.cap(bn(i),q+o*r*.7,q+o*(r+h)-d*h*.5 if d.y<.2 else q+o*(r+h)-V3(0,h*.35,0),.016,.003,k)
def b_hydrahead():
    P=[(0,.02,0),(0,.220,-.030),(0,.430,-.110),(0,.650,-.130),(0,.860,-.070),(0,1.020,.050)];B={'body':(None,(0,.02,0))};pr='body'
    for i in range(5):B[f'a{i+1}']=(pr,P[i]);pr=f'a{i+1}'
    B['aH']=(pr,P[-1]);B['aJ']=('aH',tuple(V3(*P[-1])+V3(0,-.03,.05)));b=rig('b_hydrahead',B,blend=.05,kind='hydra',necks=['a'],n=5)
    b.group(.05);H,f,p,s=drake(b,'a',P,1.25);sp=len(b.cur['p']);spines(b,lambda i:f'a{i+1}',P,.085,.075);SP=b.cur['p'][sp:];b.group(.008);drake_jaw(b,'a',H,f,p,s);b.group(.04).ell('body',(0,.0,0),(.210,.070,.210),k=.05);[b.ell('body',(.17*math.sin(a),.01,.17*math.cos(a)),(.055,.055,.055),k=.02) for a in[TAU*j/9 for j in range(9)]];drake_face(b,'a',p,s)
    b.marks.append(('spine',lambda Q:.006-np.min([b.prim(q,Q) for q in SP if q[0] in 'ce'],0)));b.mark('belly',lambda Q:np.where((Q[:,1]>.07)&(Q[:,1]<1.02),(Q[:,2]-np.interp(Q[:,1],[.02,.22,.43,.65,.86,1.02],[0,-.03,-.11,-.13,-.07,.05])-.046)-np.abs(Q[:,0])*.35,-.1));b.mark('pool',lambda Q:.050+.012*np.sin(np.arctan2(Q[:,0],Q[:,2])*9)-Q[:,1])
    def paint(p,n,g):return (C(0xffb84a)*(.85+.2*n.y),255) if 'pool' in g else (SHD(p,n),2) if 'spine' in g else (SHD(p,n)*(1-.14*(math.sin(p.y*60)>.5)),3) if 'belly' in g else (SCALE(p,n),0 if p.y<.75 else 0)
    b.skin(5600);b.bake(paint);return b
def b_hydra():
    N={'a':[(0,.560,.200),(0,.740,.300),(0,.940,.310),(0,1.130,.290),(0,1.300,.360)],'b':[(.130,.540,.160),(.250,.690,.250),(.360,.860,.260),(.420,1.040,.270),(.440,1.170,.360)],'c':[(-.130,.540,.160),(-.250,.690,.250),(-.360,.860,.260),(-.420,1.040,.270),(-.440,1.170,.360)]}
    B={'body':(None,(0,.420,0)),'t1':('body',(0,.360,-.330)),'t2':('t1',(0,.200,-.560)),'t3':('t2',(0,.090,-.800))}
    for k,P in N.items():
        pr='body'
        for i in range(4):B[f'{k}{i+1}']=(pr,P[i]);pr=f'{k}{i+1}'
        B[k+'H']=(pr,P[-1]);B[k+'J']=(k+'H',tuple(V3(*P[-1])+V3(0,-.03,.05)))
    L=[((.200,.420,.140),(.330,.260,.190),(.340,.110,.180),(.340,.020,.230)),((.190,.400,-.160),(.330,.260,-.130),(.330,.110,-.200),(.330,.020,-.150))];B.update(legbones(L));b=rig('b_hydra',B,blend=.06,kind='hydra',necks=['a','b','c'],n=4)
    b.group(.06).ell('body',(0,.430,.020),(.250,.210,.300),k=.10).ell('body',(0,.500,.120),(.215,.160,.170),k=.08).chain(['t1','t2','t3','t3'],[(0,.390,-.250),(0,.230,-.520),(0,.100,-.780),(0,.060,-1.000),(0,.090,-1.180)],[.160,.110,.070,.040,.008],.08);leggy(b,L,(.110,.082,.062,.050),k=.04,kg=.06);b.group(.03).both(lambda x:[b.ell('k'+str(i+1)+('L' if x>0 else 'R'),(x*(P[3][0]+j*.040),.024,P[3][2]+.060),(.022,.024,.040),k=.012) for i,P in enumerate(L) for j in(-1,0,1)])
    HD=[];SP=[]
    for k,P in N.items():b.group(.05);h=drake(b,k,P,1.0 if k=='a' else .86);n0=len(b.cur['p']);spines(b,lambda i,k=k:f'{k}{i+1}',P,.066,.055);SP+=b.cur['p'][n0:];HD.append((k,h))
    b.group(.02);[b.cap('body',(0,.600-.02*i,-.02-.09*i),(0,.720-.035*i,-.08-.10*i),.030,.004,.02) for i in range(4)];[b.cap('t1' if i<2 else 't2',(0,.420-.075*i,-.345-.085*i),(0,.500-.080*i,-.420-.085*i),.022,.003,.015) for i in range(5)];SP+=b.cur['p'];b.group(.008)
    for k,(H,f,p,s) in HD:b.cur.setdefault('x',0);drake_jaw(b,k,H,f,p,s);drake_face(b,k,p,s)
    b.marks.append(('spine',lambda Q:.006-np.min([b.prim(q,Q) for q in SP if q[0] in 'ce'],0)));
    def nb(Q):                                   # the pale front of each neck
        o=np.full(len(Q),-.1)
        for P in N.values():y=[p[1] for p in P];xc=np.interp(Q[:,1],y,[p[0] for p in P]);zc=np.interp(Q[:,1],y,[p[2] for p in P]);o=np.where((Q[:,1]>.66)&(Q[:,1]<P[-1][1]-.03)&(np.abs(Q[:,0]-xc)<.12),(Q[:,2]-zc-.022)-np.abs(Q[:,0]-xc)*.45,o)
        return o
    b.mark('belly',nb);b.mark('belly',lambda Q:np.where(Q[:,2]>-.35,np.where((Q[:,1]<.60)&(np.abs(Q[:,0])<.19),(Q[:,2]-.02)*.8+(.36-Q[:,1])*.9-.06,-.1),-.1));b.mark('foot',lambda Q:np.where(np.abs(Q[:,0])>.2,.045-Q[:,1],-.1))
    def paint(p,n,g):return (SHD(p,n),2) if 'spine' in g or 'foot' in g else (SHD(p,n)*(1-.14*(math.sin(p.y*70)>.5)),3) if 'belly' in g else (SCALE(p,n),0)
    b.skin(9500);b.bake(paint);return b
# ------------------------------------------------------------------ fire with a face
FLM=lambda p,n,lo,hi:lerp(.72,1.16,sstep(hi,lo,p.y))
def _fire(name,kind):
    lord=kind==2;wisp=kind==0;Y=1.10;B={'body':(None,(0,Y,0)),'tail':('body',(0,Y-.22,0)),'f1':('body',(0,Y+.20,-.02)),'f2':('f1',(0,Y+.42,-.05))}
    for i,a in enumerate((0.6,2.0,3.6,5.0)):B[f'g{i+1}']=('body',(.20*math.sin(a),Y+.12,.20*math.cos(a)))
    if not wisp:
        for x,s in((1,'L'),(-1,'R')):B['h'+s]=('body',(x*.42,Y-.02,.12))
    b=rig(name,B,blend=.10,kind='fire',lord=int(lord));b.group(.05).ell('body',(0,Y,0),(.255,.265,.240),k=.10).cap('tail',(0,Y-.16,0),(0,Y-.46,-.02),.190,.030,.10).cap('tail',(0,Y-.40,-.02),(0,Y-.62,.04),.060,.006,.05).cap('f1',(0,Y+.16,-.02),(0,Y+.42,-.05),.170,.095,.10).cap('f2',(0,Y+.40,-.05),(.0,Y+.70,.02),.095,.008,.06)
    for i,a in enumerate((0.6,2.0,3.6,5.0)):s_,c_=math.sin(a),math.cos(a);b.cap(f'g{i+1}',(.18*s_,Y+.10,.18*c_),(.27*s_,Y+.30,.27*c_-.03),.095,.050,.08).cap(f'g{i+1}',(.27*s_,Y+.30,.27*c_-.03),(.24*s_,Y+.50-.04*i,.24*c_),.050,.006,.05)
    if not wisp:
        b.group(.02);
        def hand(x):
            s='h'+('L' if x>0 else 'R');b.ell(s,(x*.42,Y-.02,.12),(.082,.090,.082),k=.03);b.cap(s,(x*.42,Y+.04,.10),(x*.46,Y+.24,.02),.060,.006,.05);[b.cap(s,(x*(.42+i*.045),Y-.07,.15),(x*(.42+i*.060),Y-.15,.20),.030,.010,.02) for i in(-1,0,1)]
        b.both(hand)
    ME=[]
    def face(m):
        for x in(1,-1):
            q,g=b.onskin((x*.098,Y+.045,.24));M=aim_(tuple(V3(*q)+V3(*g)*.001),V3(*g));L=M.inverted().to_3x3()@V3(0,1,0);L=V3(L.x,0,L.z).normalized();R=V3(L.z,0,-L.x);pts=[(.046*math.cos(t)*(1 if not lord else 1.05),.066*math.sin(t)*(.75 if lord else 1)+(-x*.0)) for t in[TAU*j/16 for j in range(16)]]
            if lord:pts=[(u,min(v,.018-.55*x*u)) for u,v in pts]
            V=[M@(L*v+R*u+V3(0,.004,0)) for u,v in pts];m.mesh([M@V3(0,.012,0)]+V,[(0,1+j,1+(j+1)%16) for j in range(16)],lambda co,n,t:C(0x2a0c04),angle=180,zone=None,ao=0);ball(m,1,hexc(0xfff4c0),M=M@Matrix.Translation(L*.026+R*.014*x+V3(0,.012,0))@Matrix.Diagonal((.013,.006,.017,1)),seg=8,rows=5,zone=None,ao=0)
        P=[]
        for j in range(13):u=lerp(-1,1,j/12);q,g=b.onskin((u*.090,Y-.085+(u*u*.030 if not lord else -u*u*.030),.23));P.append((V3(*q)+V3(*g)*.003,u))
        m.loft([[p+V3(0,h*(1-u*u)**.5*(.028 if not lord else .024)*(1.0 if k==0 else -1.0)*.8,0) for k,h in((0,1),(1,1))] for p,u in P],lambda co,n,t:C(0x3a1004),caps=False,closed=False,zone=None,angle=180,ao=0)
    if lord:
        rnd=random.Random(6)
        def rocks(m):
            for i in range(11):
                a=TAU*i/11
                if math.cos(a)>.45:continue
                q,g=b.onskin((.26*math.sin(a),Y-.13+.03*math.sin(i*2.3),.26*math.cos(a)));r=rnd.uniform(.055,.085);m.lathe([(r*math.sin(math.pi*t/4),-r*math.cos(math.pi*t/4)) for t in range(5)],6,lambda co,n,t:C(0x3a2a26)*(.6+.8*(.5+.5*n.y)),M=TR(*q)@RY(i)@RX(i*1.7)@Matrix.Diagonal((1.25,.85,.7,1)),zone=None,angle=20)
        b.piece('body',rocks);b.piece('f1',lambda m:[horn(m,[(x*.115,Y+.225,.085),(x*.235,Y+.315,.080),(x*.275,Y+.450,.120),(x*.235,Y+.570,.170)],.046,0x3a2a26,0x8a5a3a,ring=5) for x in(1,-1)]);sided(lambda x,s:b.piece('h'+s,lambda m:m.lathe([(.070,-.030),(.098,-.026),(.104,0),(.098,.026),(.070,.030)],12,lambda co,n,t:C(0x3a2a26)*(.6+.8*(.5+.5*n.y)),M=TR(x*.42,Y+.03,.11)@RZ(x*.2),zone=None,angle=30)))
    b.mark('mid',lambda P:.030+(Y+.16+.05*np.sin(np.arctan2(P[:,0],P[:,2])*4)-P[:,1])*.5-np.where(np.abs(P[:,0])>.33,.5,0));b.mark('core',lambda P:np.where(np.abs(P[:,0])<.33,.215-np.sqrt((P[:,0])**2+((P[:,1]-(Y-.02))*.92)**2)-.02*np.sin(np.arctan2(P[:,0],P[:,1]-Y)*5),.05-np.hypot(np.abs(P[:,0])-.42,P[:,1]-(Y-.04))))
    b.cur=None;b.group(.0) if 0 else None;b.gr=[g for g in b.gr];b.piece('body',face)
    paint=lambda p,n,g:(lerp(.92,1.12,.5+.5*n.y),2) if 'core' in g else (lerp(.88,1.06,.5+.5*n.y),1) if 'mid' in g else (lerp(1.06,.86,sstep(Y+.2,Y+.65,p.y)),0)
    b.skin(4600);b.bake(paint,aoK=.35);return b
def b_wisp():return _fire('b_wisp',0)
def b_firespirit():return _fire('b_firespirit',1)
def b_emberlord():return _fire('b_emberlord',2)
