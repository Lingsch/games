# tails3.py: what hangs on the body, in metres on the plain body: tails, wings, the bee's end, boulders, bark, fins, feathers, a key. After the first designs.
import sys;sys.path.insert(0,'/home/claude/hd/people')
from parts3 import *
import bodyparts as BP_
BS=.845;TB=BP_.TB0;J3={k:np.array(v)*BS for k,v in TB.J.items()}
def outb(y,a,part=None):
    # the plain body's skin at this height (m), looking from the middle in the direction a (radians, 0 = front)
    d=A_(math.sin(a),0,math.cos(a)).astype(np.float32);w=(A_(0,y/BS,0)+d*.30)[None].astype(np.float32)
    for _ in range(50): D,_n=BP_noarm().at(w,False);w[0]-=d*np.clip(D[0],-.04,.04)*.8
    return w[0]*BS
_na=None
def BP_noarm():
    global _na
    if _na is None: _na=Soft();_na.S=TB.S[:TB.i1]
    return _na
ROOT=A_(0,.735,-.088)
def lathe_(P,R,roles,joint,n=18,up=(0,1,0),sq=1.):
    # a round body along the line P, its bands in their own colours; roles: one for every stretch
    P=np.array(P,float);m=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];ring=[]
    for i in range(m): u=np.cross(T[i],[1,0,0]);u/=np.linalg.norm(u);v=np.cross(T[i],u);ring.append([P[i]+(u*math.cos(2*math.pi*j/n)+v*math.sin(2*math.pi*j/n)*sq)*R[i] for j in range(n)])
    out={};c=P.mean(0);V=np.array([p for r in ring for p in r],np.float32);F=np.array([x for i in range(m-1) for j in range(n) for x in ((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n),(i*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))],np.int32);N=smooth(V,F);cc=np.repeat(P,n,0)
    if ((V-cc)*N).sum()<0: F=F[:,::-1];N=-N
    for i in range(m-1): out.setdefault(roles[i],[]).append(F[i*2*n:(i+1)*2*n])
    o=[]
    for ro,fs in out.items(): f=np.concatenate(fs);u=np.unique(f);ix=np.full(len(V),-1);ix[u]=np.arange(len(u));o.append((V[u],N[u],np.ones((len(u),3),np.float32),ix[f].astype(np.int32),ro,joint))
    return o
def tail3(kind,L=1.):
    r=ROOT;q=lambda *a:r+A_(*a)*L
    if kind=='paddle':      # the axolotl's: thick, with a frill above and below and a row of dots
        P=[r+A_(0,.02,.04),q(0,-.03,-.10),q(0,-.12,-.24),q(0,-.19,-.40),q(0,-.20,-.56),q(0,-.16,-.68)];R=[.064*L,.058*L,.046*L,.034*L,.020*L,.004];o=[rod(P,R,'skin','tail',20,12)];c=cr(np.array(P,np.float32),26);T=np.gradient(c,axis=0);n=26
        for sg,hh,ro in ((1,.105,'acc2'),(-1,.060,'acc2')):
            for f in (1,-1):
                V=[];F=[]
                for i in range(n): t=T[i]/np.linalg.norm(T[i]);u=np.cross(t,[1,0,0])*sg;u=u/np.linalg.norm(u);u=u if u[1]*sg>0 else -u;rr=float(np.interp(i/(n-1),np.linspace(0,1,len(R)),R));h=rr*.7+hh*L*(math.sin(math.pi*min(1,(i+.6)/(n-.3)))**.55)*(1+.13*math.sin(i*1.9));V+=[c[i]+u*rr*.4+A_(.010*f,0,0),c[i]+u*h+A_(.0015*f,0,0)]
                for i in range(n-1): a=i*2;F+=[(a,a+2,a+3),(a,a+3,a+1)]
                V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
                if N[:,0].mean()*f<0: F=F[:,::-1];N=-N
                o.append((V,N,np.ones((len(V),3),np.float32),F,ro,'tail'))
        for i in range(3,20,2):
            rr=float(np.interp(i/(n-1),np.linspace(0,1,len(R)),R))
            for s in (1,-1): o.append(ball(c[i]+A_(s*rr*.93,0,0),.0075*L,'acc','tail',.0045))
        return o
    if kind=='brush':       # the varr's: thick fur with a white end
        P=[r+A_(0,.01,.03),q(0,.005,-.09),q(0,-.02,-.20),q(0,-.03,-.31),q(0,.02,-.41),q(0,.09,-.47)];R=[.030*L,.044*L,.074*L,.084*L,.062*L,.010];c=cr(np.array(P,np.float32),30);Rr=np.interp(np.linspace(0,1,30),np.linspace(0,1,len(R)),R);k=20;o=lathe_(c,Rr,['skin']*k+['acc']*(29-k),'tail',14)
        for i in range(4,29,4):
            t=c[min(29,i+1)]-c[i-1];t/=np.linalg.norm(t);u=np.cross(t,[1,0,0]);u/=np.linalg.norm(u);v=np.cross(t,u);m=7
            for j in range(m): a=2*math.pi*(j+.5*((i//4)%2))/m;d=u*math.cos(a)+v*math.sin(a);b=c[i]+d*Rr[i]*.80;l=.095*L;o.append(blade([b,b+t*l*.55+d*.026*L,b+t*l+d*.010*L],.036*L,'skin' if i<k-1 else 'acc','tail',.014*L,d,6,.7,.75))
        return o
    if kind=='dragon':      # the kobold's: long, with a row of spikes and a spiked end
        P=[r+A_(0,.02,.05),q(0,-.06,-.10),q(0,-.19,-.24),q(0,-.31,-.42),q(0,-.33,-.62),q(0,-.25,-.80),q(0,-.13,-.92)];R=[.074*L,.066*L,.054*L,.042*L,.030*L,.018*L,.004];o=[rod(P,R,'skin','tail',24,12)];c=cr(np.array(P,np.float32),34);T=np.gradient(c,axis=0)
        for i in range(3,32,3):
            t=T[i]/np.linalg.norm(T[i]);u=np.cross([1,0,0],t);u/=np.linalg.norm(u);u=u if u[1]>0 else -u;rr=float(np.interp(i/33,np.linspace(0,1,7),R));l=(.062-.026*i/33)*L;o+=gem(c[i]+u*rr*.75,u*1.+t*.45,l,.022*L*(1-.4*i/33),'acc','acc','tail',4,.78)
        e=c[-1];t=T[-1]/np.linalg.norm(T[-1])
        for a in (-.75,0,.75): d=t*math.cos(a)+A_(math.sin(a),.1,0);o+=gem(e-t*.03*L,d,.085*L,.020*L,'acc','acc','tail',4,.78)
        return o
    if kind=='plumes':      # the quetzal's: long feathers that bend down and out
        o=[]
        for i,(x,l,ro) in enumerate(((0,.92,'hair'),(.055,.80,'x2'),(-.055,.80,'x2'),(.105,.62,'acc'),(-.105,.62,'acc'))):
            b=r+A_(x*.35,.0,.012);e=b+A_(x*2.2,-.46*l,-.62*l)*L;m=b+(e-b)*.45+A_(0,.10*l*L,0);o.append(blade([b,m,b+(e-b)*.75+A_(0,.055*l*L,0),e],.034*L,ro,'tail',.009,(x*2,1,-.3),12,.45,.45));q0=b+(e-b)*.80+A_(0,.045*l*L,.006);o.append(blade([q0,(q0+e)/2+A_(0,.016*L,.004),e+(e-q0)*.10],.030*L,'acc2','tail',.011,(x*2,1,-.3),6,.5,.9))
        return o
def bee_end(L=1.):
    # striped, behind the hips
    r=A_(0,.840,-.075);n=22;P=[];R=[];ax=A_(0,-.30,-.954)
    for i in range(n): t=i/(n-1);P.append(r+ax*.40*L*t+A_(0,-.05*t*t*L,0));R.append((.150*math.sin(math.pi*min(1,.10+.90*t**.85))**.62+.004)*L if i<n-1 else .003)
    ro=['skin' if (i//3)%2==0 else 'acc' for i in range(n-1)];o=lathe_(P,R,ro,'tail',22);o.append(rod([P[-1]-ax*.012,P[-1]+ax*.045*L],[.010,.001],'acc','tail',4,7));return o
def plate(Q,role,joint,z=0.,frame=None):
    # a flat shape seen from both sides; Q: outline (n, 2) in the wing's own plane; frame: (root, along, up, out)
    r,a,u,n=frame;Q=np.asarray(Q,float);c=Q.mean(0);V=[];F=[];k=len(Q)
    for s in (1,-1):
        b=len(V);V.append(r+a*c[0]+u*c[1]+n*(z*s));V+= [r+a*q[0]+u*q[1]+n*(z*s) for q in Q];F+=[(b,b+1+i,b+1+(i+1)%k) if s>0 else (b,b+1+(i+1)%k,b+1+i) for i in range(k)]
    V=np.array(V,np.float32);N=np.concatenate([np.tile(n,(k+1,1)),np.tile(-n,(k+1,1))]).astype(np.float32);F=np.array(F,np.int32);f=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])
    if f@n<0: F=F[:,::-1]
    return (V,N,np.ones((len(V),3),np.float32),F,role,joint)
def loop2(P,n=30): P=np.array(P+P[:3],float);P=np.concatenate([P,np.zeros((len(P),1))],1).astype(np.float32);q=cr(P,int(n*(len(P)-1)/(len(P)-3)))[:, :2];m=len(P)-3;return q[:n]
def inset(Q,k,c=None): c=Q.mean(0) if c is None else np.array(c);return c+(Q-c)*k
def frame_(root,a,u): a=A_(*a);a/=np.linalg.norm(a);u=A_(*u);u-=u@a*a;u/=np.linalg.norm(u);return (A_(*root),a,u,np.cross(a,u))
def moth_wings(L=1.):
    o=[]
    for sd in (1,-1):
        for j,(rt,a,u,S_,nm) in enumerate((((.030,1.080,-.090),(.78,.55,-.30),(-.50,.84,.10),[(0,0),(.10,.055),(.30,.150),(.47,.190),(.52,.120),(.47,.010),(.40,-.085),(.27,-.095),(.11,-.045)],'wing'),((.028,1.000,-.086),(.72,-.60,-.34),(.58,.80,.10),[(0,0),(.09,.060),(.23,.110),(.34,.075),(.36,-.010),(.46,-.075),(.33,-.095),(.19,-.090),(.08,-.045)],'wingb'))):
            jn=nm+('L' if sd>0 else 'R');f=frame_(rt,a,u);Q=loop2([(x*L*1.10,y*L*1.10) for x,y in S_],40);c=Q.mean(0);e=c+A_(.055*L,.018*L) if j==0 else c+A_(.02*L,.0);ps=[plate(Q,'acc',jn,.0035,f),plate(inset(Q,.905),'x1',jn,.0052,f),plate(inset(Q,.74),'acc2',jn,.0066,f),plate(inset(Q,.665),'x1',jn,.0080,f)]
            for q,(rr,ro) in enumerate(((.066,'acc'),(.054,'acc2'),(.036,'acc'),(.016,'horn'))): ps.append(plate([e+A_(math.cos(t),math.sin(t))*rr*L*(1 if j==0 else .82) for t in np.linspace(0,2*math.pi,17)[:-1]],ro,jn,.0094+.0014*q,f))
            k=Q[np.argsort(-Q[:,1])[:1]][0]
            for q in (.30,.42,.54): p=inset(Q,.82)[int(q*40)%40];ps.append(plate([p+A_(math.cos(t),math.sin(t))*.0115*L for t in np.linspace(0,2*math.pi,9)[:-1]],'horn',jn,.0098,f))
            o+=ps if sd>0 else [mir(p) for p in ps] if False else [(v*A_(-1,1,1).astype(np.float32),nn*A_(-1,1,1).astype(np.float32),cc,ff[:,::-1],ro,jn) for v,nn,cc,ff,ro,_ in ps]
    return o
def bee_wings(L=1.):
    o=[]
    for sd in (1,-1):
        for j,(rt,a,u,S_,nm) in enumerate((((.030,1.085,-.090),(.80,.58,-.34),(-.50,.84,.10),[(0,0),(.12,.050),(.30,.095),(.44,.075),(.47,.010),(.42,-.055),(.26,-.070),(.10,-.030)],'wing'),((.028,1.020,-.088),(.90,.06,-.42),(-.05,.98,.10),[(0,0),(.09,.040),(.22,.070),(.33,.045),(.34,-.010),(.27,-.055),(.13,-.045)],'wingb'))):
            jn=nm+('L' if sd>0 else 'R');f=frame_(rt,a,u);Q=loop2([(x*L,y*L*1.15) for x,y in S_],34);ps=[plate(Q,'x1',jn,.0030,f)];c=Q.mean(0);I=inset(Q,.90);cuts=np.linspace(0,34,6).astype(int)[:-1]
            # panes between the ribs
            for q in range(5):
                i0,i1=cuts[q],cuts[(q+1)%5] if q<4 else 34;P=[I[i%34] for i in range(i0,i1+1)]+[c];P=np.array(P);ps.append(plate(inset(P,.90),'x2' if q%2 else 'x3',jn,.0046,f))
            o+=ps if sd>0 else [(v*A_(-1,1,1).astype(np.float32),nn*A_(-1,1,1).astype(np.float32),cc,ff[:,::-1],ro,jn) for v,nn,cc,ff,ro,_ in ps]
    return o
def onarm(t,a,off=0.,seg='arm',sd=1,fw=1.):
    # a place on the skin of the left arm: seg 'arm' or 'fore', t down it, a round it (0 = outside, + = to the front)
    A,B_=(J3['armL'],J3['foreL']) if seg=='arm' else (J3['foreL'],J3['handL']);c=A+(B_-A)*t;d=A_(math.cos(a),0,math.sin(a));w=((c+d*.14)/BS)[None].astype(np.float32);S=Soft();S.S=TB.S[TB.i2:]
    for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0],-.03,.03)*.8
    p=w[0]*BS+d*off;return p*A_(sd,1,1),d*A_(sd,1,1)
def boulders(style='slabs',f=0):
    # the grael: stones on the shoulders and forearms, points of ember on the shoulders
    o=[]
    for sd in (1,-1):
        s='L' if sd>0 else 'R'
        for i,(t,a,hf,ro) in enumerate(((-.02,.05,(.050,.056,.030),'hair'),(.16,.95,(.040,.050,.022),'horn'),(.16,-1.05,(.042,.052,.024),'skin'),(.42,.0,(.040,.056,.022),'skin'),(.44,1.2,(.034,.050,.018),'hair'))): p,d=onarm(t,a,.006,'arm',sd);o.append(rock(p,hf,d+A_(0,.35 if t<.1 else 0,0),(0,1,0),ro,'arm'+s+('!' if t<.1 else ''),60+i,3,.010))
        for i,(t,a,hf,ro) in enumerate(((.22,.0,(.044,.058,.026),'hair'),(.30,1.5,(.040,.056,.022),'skin'),(.26,-1.5,(.040,.058,.022),'horn'),(.66,.10,(.046,.060,.024),'skin'),(.70,1.6,(.038,.050,.020),'horn'),(.70,-1.5,(.040,.052,.020),'hair'))): p,d=onarm(t,a,.006,'fore',sd);o.append(rock(p,hf,d,(0,1,0),ro,'fore'+s,70+i,3,.010))
        for (dx,dz,l,r,lean) in ((.010,.0,.085,.024,.35),(.040,.025,.060,.019,.8),(.030,-.030,.055,.018,.7)): b=J3['armL']*A_(sd,1,1)+A_(sd*dx,.052,dz);o+=gem(b,(sd*lean,1,dz*6),l,r,'acc','acc2','arm'+s+'!')
    return o
def bark_limbs(L=1.,seed=4):
    # the treant: knots at the shoulders, bark that stands off round the forearms, knees of wood, a leaf at the wrist
    g=np.random.default_rng(seed);o=[]
    for sd in (1,-1):
        s='L' if sd>0 else 'R';c=J3['armL']*A_(sd,1,1);o.append(ball(c+A_(sd*.016,.012,0),.060,'skin','arm'+s,.017,(.056,.062,.060)))
        for i in range(9): a=2*math.pi*i/9;p0,d=onarm(.20,a,.004,'fore',sd);p1,_=onarm(.92,a,.004,'fore',sd);h=g.uniform(-.018,.022);o.append(rod([p0+A_(0,h,0)+d*.014,p0*.5+p1*.5+d*.012,p1+d*.001],[.0125,.0165,.0110],'skin' if i%3 else 'x3','fore'+s,6,6))
        p,d=onarm(.30,.1,.012,'fore',sd);o.append(blade([p,p+d*.030+A_(0,.045,0),p+d*.040+A_(0,.105,0)],.026,'x4','fore'+s,.006,d,7,.3,.95))
        k=J3['shinL']*A_(sd,1,1)+A_(0,.004,.030);o.append(ball(k,.042,'skin','shin'+s,.012,(.040,.044,.030)))
    return o
def leafskirt(col='x4',n=15,y=.790,l=.115,joint='pelvis',z=1.):
    o=[]
    for r in range(2):
        for i in range(n): a=2*math.pi*(i+.5*r)/n;p=outb(y+.022*r,a);d=A_(math.sin(a),0,math.cos(a));o.append(blade([p+d*.004,p+d*.030+A_(0,-l*.45,0),p+d*.026+A_(0,-l,0)],.030,col if (i+r)%3 else 'acc2',joint,.007,d,6,.45,.92))
    return o
def leafcollar(n=13):
    o=[]
    for i in range(n): a=2*math.pi*i/n;d=A_(math.sin(a),0,math.cos(a));b=A_(0,1.205,-.020)+d*A_(.070,0,.062);o.append(blade([b,b+d*.045+A_(0,.004,0),b+d*.082+A_(0,-.050,0)],.030,('hair','acc2','x1')[i%3],'spine!',.009,d+A_(0,.8,0),7,.5,.8))
    return o
def arm_plumes(L=1.):
    # the quetzal: feathers that hang from the forearm
    o=[]
    for sd in (1,-1):
        s='L' if sd>0 else 'R'
        for r in range(2):
            for i in range(6-r): t=.12+.15*(i+.5*r);p,d=onarm(t,-.75+.35*r,.002,'fore',sd);l=(.150-.012*i-.03*r)*L;o.append(blade([p,p+d*.035+A_(0,-l*.45,-.012),p+d*.045+A_(0,-l,-.030)],.026,('hair','acc')[r] if i%2 else ('x2','hair')[r],'fore'+s,.008,d,6,.5,.7))
    return o
def limb_fins(L=1.):
    # the merfolk: fins at the forearm and the calf
    o=[]
    for sd in (1,-1):
        s='L' if sd>0 else 'R'
        for i in range(3): p,d=onarm(.22+.20*i,-.5,.0,'fore',sd);l=(.125-.018*i)*L;o.append(blade([p-d*.006,p+d*l*.5+A_(0,l*.42,-.02),p+d*l*.62+A_(0,l*1.0,-.05)],.022,('acc','acc2')[i%2],'fore'+s+'!',.008,(0,.2,1),6,.7,.95))
        K=J3['shinL']*A_(sd,1,1)
        for i in range(3): p=K+A_(sd*.040,-.060-.052*i,-.030);l=(.120-.018*i)*L;o.append(blade([p,p+A_(sd*.045,l*.45,-.028),p+A_(sd*.050,l*1.0,-.050)],.022,('acc','acc2')[i%2],'shin'+s+'!',.008,(.2,.2,1),6,.7,.95))
    return o
def claws(kind='talon'):
    # bare feet: three toes in front, one behind
    o=[]
    for sd in (1,-1):
        s='L' if sd>0 else 'R';f=J3['footL']*A_(sd,1,1)
        for i,a in enumerate((-.42,0.,.42)):
            d=A_(math.sin(a),0,math.cos(a));b=f+A_(0,-.030,.080)+d*.02;l=.085
            if kind=='talon': o.append(rod([b-d*.05+A_(0,.012,0),b+d*.03+A_(0,.004,0),b+d*l+A_(0,-.012,0)],[.022,.021,.014],'horn','foot'+s,7,8,False));o.append(rod([b+d*l*.92+A_(0,-.010,0),b+d*(l+.022)+A_(0,-.010,0),b+d*(l+.040)+A_(0,-.024,0)],[.013,.010,.001],'dark','foot'+s,6,7))
            else: o.append(rod([b+d*.050+A_(0,-.004,0),b+d*.082+A_(0,-.002,0),b+d*.108+A_(0,-.016,0)],[.014,.011,.001],'horn' if kind=='claw' else 'skin','foot'+s,6,7))
        if kind=='talon': b=f+A_(0,-.030,-.055);o.append(rod([b,b+A_(0,.0,-.035),b+A_(0,-.020,-.058)],[.016,.012,.001],'dark','foot'+s,6,7))
    return o
def cog_joints():
    # the clockwork: balls at the elbows, knees and shoulders, rings at the neck, a key in the back
    o=[]
    for sd in (1,-1):
        s='L' if sd>0 else 'R'
        for n_,r,j in (('foreL',.043,'fore'),('shinL',.056,'shin'),('armL',.058,'arm')): c=J3[n_]*A_(sd,1,1);o.append(ball(c,r,'acc2',j+s,r*.30));o.append((lambda p:(p[0],p[1],np.ones_like(p[2]),p[3],'horn',p[5]))(ring_(c,(0,1,0),r*.98,.0075,'horn',m=20,k=8,joint=j+s)))
    for i in range(3): o.append((lambda p:(p[0],p[1],np.ones_like(p[2]),p[3],p[4],p[5]))(ring_((0,1.190+.017*i,-.022),(0,1,.06),.058+.004*(2-i),.0095,'horn' if i%2==0 else 'acc2',m=24,k=8,joint='spine')))
    return o
def backkey3(L=1.):
    b=A_(0,1.085,-.085);o=[rod([b,b+A_(0,0,-.115)*L],[.014,.014],'acc2','key',4,10,False),(lambda p:(p[0],p[1],np.ones_like(p[2]),p[3],'horn','key'))(ring_(b+A_(0,0,-.018),(0,0,1),.024,.007,'horn',m=18,k=8,joint='key'))];e=b+A_(0,0,-.125)*L
    for s in (1,-1): o.append((lambda p:(p[0],p[1],np.ones_like(p[2]),p[3],'horn','key'))(ring_(e+A_(s*.040,0,0)*L,(0,0,1),.030*L,.0115*L,'horn',m=20,k=8,joint='key')))
    o.append(ball(e,.017*L,'horn','key'));return o
def ruffle(ro='horn',two__=None,L=1.):
    # a deep fluffy collar in metres, for moth and bee
    o=[]
    for r in range(2):
        k=15-r
        for i in range(k): a=2*math.pi*(i+.5*r)/k;d=A_(math.sin(a),0,math.cos(a));b=A_(0,1.190+.022*r,-.018)+d*A_(.066-.006*r,0,.058-.006*r);l=(.100-.018*r)*L;o.append(blade([b,b+d*l*.55+A_(0,.004,0),b+d*l*.90+A_(0,-l*.62,0)],.031,ro if not two__ or i%2 else two__,'spine!',.015,d+A_(0,.8,0),7,.7,.5))
    return o

def bark_body(seed=9):
    # the treant's trunk: slabs of pale bark that stand off the brown wood, on the chest, the thighs and the shins; roots for toes
    g=np.random.default_rng(seed);o=[]
    for i in range(15):
        a=2*math.pi*(i+.5)/15;y0=.86+g.uniform(0,.03);y1=1.12+g.uniform(-.03,.035)-(.02 if abs(math.sin(a))>.8 else 0);d=A_(math.sin(a),0,math.cos(a));P=[outb(y,a)+d*k for y,k in ((y0,.002),((y0+y1)/2,.010),(y1,.004))];o.append(rod(P,[.014,.026,.016],'skin' if i%4 else 'x3','spine',7,6))
    for sd in (1,-1):
        s='L' if sd>0 else 'R';K,F_=J3['shinL']*A_(sd,1,1),J3['footL']*A_(sd,1,1);H=J3['legL']*A_(sd,1,1)
        for i in range(8): a=2*math.pi*i/8;d=A_(math.sin(a),0,math.cos(a));h=g.uniform(-.02,.02);o.append(rod([K*.80+F_*.20+d*.046+A_(0,h,0),K*.45+F_*.55+d*.050,K*.10+F_*.90+d*.040],[.012,.020,.012],'skin' if i%3 else 'x3','shin'+s,6,6))
        for i,a in enumerate((-.75,-.25,.25,.75)): d=A_(math.sin(a),0,math.cos(a));b=F_+A_(0,-.028,.050);o.append(rod([b,b+d*.055+A_(0,-.008,0),b+d*.115+A_(0,-.030,0)],[.024,.021,.007],'skin','foot'+s,7,7))
    return o
