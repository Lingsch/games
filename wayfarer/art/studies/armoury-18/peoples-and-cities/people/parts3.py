# parts3.py: the parts that make each people what it is, after their first designs. Pieces: (V, N, C, F, role, joint), as in kin.py
import sys;sys.path.insert(0,'/home/claude/hd/people')
from races import *
from hair2 import *
A_=lambda *a:np.array(a,float)
def soft(shapes,lo,hi,h=.009,role='skin',joint='head',ao=.0,under=0.):
    S=Soft();shapes(S);return blob(S,np.array(lo,float),np.array(hi,float),h,role,joint,ao=ao,under=under)
def blade(P,w,role,joint='ear',h=.018,flat=(0,0,1),n=9,root=.5,point=1.,tone=1.): return leaf([A_(*p) for p in P],w,role,h,tone=tone,flat=flat,n=n,joint=joint,point=point,root=root,streak=.0)
def wedge(S,y,z,out,up,back,w,inner='acc',joint='ear',droop=0.,inw=.62,y1=None,thick=.020):
    # a broad pointed ear, with another colour inside
    r=side(S,y,z,-.035);t=r+A_(out,up,-back);m=r*.45+t*.55+A_(0,.055*out/.4,.0);f=A_(.10,-.10,1.);m2=r*.45+t*.55+A_(0,.055*out/.4,0);P=[r,r*.75+t*.25+A_(0,.02,0),m,t+A_(0,-droop,0)]
    o=[blade(P,w,'skin',joint,thick,f,11,.62)];off=f/np.linalg.norm(f)*(thick*.95);q=lambda k:r+(t-r)*k;Q=[q(.10)+off,q(.30)+A_(0,.012,0)+off,(m-r)*.98+r+off*1.05,q(.86)+A_(0,-droop*.8,0)+off*.7];o.append(blade(Q,w*inw,inner,joint,thick*.45,f,9,.55));return two(o)
def rod(P,R,role,joint='head',n=14,m=10,tip=True): V,N,C,F,r,j=tube([A_(*p) for p in P],R,role,n,m,joint=joint,c0=1.,c1=1.,tip=tip);return (V,N,C,F,r,j)
def split(P,R,k,ra,rb,joint='head',m=10,n=18):
    # one horn in two colours, changing at the part k of its length
    C=cr(np.array(P,np.float32),n);t=np.linspace(0,1,n);Rr=np.interp(t,np.linspace(0,1,len(R)),R);i=int(round(k*(n-1)));a=tube(C[:i+1],Rr[:i+1],ra,i+1,m,joint=joint,c0=1,c1=1,tip=False);b=tube(C[i:],Rr[i:]*1.0,rb,n-i,m,joint=joint,c0=1,c1=1);return [a,b]
def ball(c,r,role,joint='head',h=None,rr=None): c=A_(*c);rr=rr or (r,r,r);return soft(lambda S:S.ell(tuple(c),rr,0),c-max(rr)*1.25,c+max(rr)*1.25,h or r*.30,role,joint)
def bead(S,p,r,role='dark',flat=.45,joint='head'):
    # a small dome on the skin
    p=A_(*p).astype(np.float32);n=outn(S,p);R=basis(n);V=[p+n*r*flat];F=[];k=10
    for i in range(k): a=2*math.pi*i/k;V.append(p+(R[0]*math.cos(a)+R[1]*math.sin(a))*r*.72+n*r*flat*.72)
    for i in range(k): a=2*math.pi*i/k;V.append(p+(R[0]*math.cos(a)+R[1]*math.sin(a))*r-n*.006)
    F=[(0,1+i,1+(i+1)%k) for i in range(k)]+[x for i in range(k) for x in ((1+i,1+k+i,1+k+(i+1)%k),(1+i,1+k+(i+1)%k,1+(i+1)%k))];V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
    if (N@n).mean()<0: F=F[:,::-1];N=-N
    return (V,N,np.ones((len(V),3),np.float32),F,role,joint)
# ---------- axolotl ----------
def x_gills(S,L=1.,style='leaf'):
    o=[]
    for i,(y,a,l0) in enumerate(((.665,.98,.40),(.500,.26,.42),(.335,-.24,.36))):
        r=side(S,y,-.090,-.03);l=l0*L;d=A_(math.cos(a),math.sin(a),-.26);d/=np.linalg.norm(d);P=[r,r+d*l*.5+A_(0,.02,0),r+d*l+A_(0,.05*L,-.01)];o.append(rod(P,[.034,.026,.010],'acc','ear',9,8));c=cr(np.array(P,np.float32),14);T=np.gradient(c,axis=0);m_=range(2,14) if style=='leaf' else range(3,14,2)
        for m in m_:
            t=T[m]/np.linalg.norm(T[m]);u=np.cross(t,[0,0,1.]);u/=np.linalg.norm(u);f=l*(.25 if style=='leaf' else .30)*(.70+.55*math.sin(math.pi*min(1,(m-1)/11)))*(1 if m<13 else .8)
            for sd in (1,-1): o.append(blade([c[m],c[m]+(u*sd*.75+t*.45)*f*.55,c[m]+(u*sd*.80+t*.95)*f],.030 if style=='leaf' else .044,'acc2' if m<11 else 'horn','ear',.017,(0,0,1),5,.55,.55))
    return two(o)
def x_fin(S,L=1.): return topfin(S,L,'acc2')
# ---------- quetzal ----------
def q_beak(S,style='hook'):
    l,hk,dp={'hook':(1.,1.,1.),'long':(1.75,.45,.88),'short':(.78,.7,.94)}[style];z0=fz(S,0,.37)-.11;Z=lambda q:z0+q*l
    u=soft(lambda B:(B.chain([(0,.392,z0),(0,.388,Z(.125)),(0,.352,Z(.225)),(0,.300-.045*hk,Z(.262))],[.122*dp,.098*dp,.056*dp,.013],.04,sq=.94,ax=(1,0,0)),B.box((0,.180,z0+.15),(.4,.135,.9),.016,op=1,r=.004)),(-.17,.20,z0-.15),(.17,.55,Z(.30)+.05),.0095,'horn')
    d=soft(lambda B:(B.chain([(0,.300,z0),(0,.290,Z(.115)),(0,.292,Z(.190))],[.092*dp,.066*dp,.016],.03,sq=.86,ax=(1,0,0)),B.box((0,.445,z0+.1),(.4,.135,.9),.010,op=1,r=.004)),(-.14,.17,z0-.12),(.14,.33,Z(.22)+.03),.0095,'x1','jaw')
    return [u,d]+two([bead_at((.036*dp,.445,Z(.135)),.0105)])
def bead_at(c,r,role='dark',joint='head'): return ball(c,r,role,joint,r*.45)
def q_crest(S,style='fan',L=1.):
    o=[]
    if style in('fan','plume'):
        for lay,(k,z,ln,ro) in enumerate(((5,.02,.36,'hair'),(4,.13,.22,'x2'),(4,-.10,.30,'acc'))):
            for i in range(k):
                f=(i-(k-1)/2)/((k-1)/2);b=crown(S,f*.135,z,-.03);l=ln*L*(1-.22*abs(f));d=A_(f*.95,1.,-.55 if style=='fan' else -1.05);d/=np.linalg.norm(d);e=b+d*l+A_(0,0 if style=='fan' else -.10*L,0);m=b+(e-b)*.5+A_(0,.03,.02);o.append(blade([b,m,e],.066,ro,'hair',.020,(f*.3,.25,1),8,.45,.80));k2=.62;q=b+(e-b)*k2+A_(0,.018,.022);
                if lay==0: o.append(blade([q,q+(e-q)*.55+A_(0,.01,.004),e+d*.030],.044,'acc2','hair',.024,(f*.3,.25,1),6,.6,.90))
    elif style=='spike':
        for i in range(7): f=i/6;a=math.radians(48+122*f);d=A_(0,math.sin(a),math.cos(a));p=A_(0,.555,-.045)+d*.38;l=(.16+.13*math.sin(math.pi*min(1,f*1.25)))*L;g=d+A_(0,.25,-.55);g/=np.linalg.norm(g);[o.append(blade([p+A_(s*.03,0,0),p+g*l*.5+A_(s*.05,.01,0),p+g*l+A_(s*.06,0,-.02)],.042,'hair' if i%2 else 'x2','hair',.018,(1,0,.1),7,.6,.9)) for s in (1,-1)]
    elif style=='sleek':
        for r in range(3):
            for i in range(7-r): f=(i-(6-r)/2)/3;b=crown(S,f*.20,.10-.13*r,-.015);o.append(blade([b,b+A_(f*.02,.035,-.13),b+A_(f*.05,.005,-.27)],.058,'hair' if (i+r)%2 else 'x2','hair',.016,(f*.2,1,.2),7,.5,.7))
    return o
def q_cheeks(S,L=1.):
    o=[]
    for r,(z,k) in enumerate(((-.10,4),(-.20,4),(-.30,3))):
        for i in range(k): y=.62-.115*i-.02*r;p=side(S,y,z,-.012);d=A_(.40,-.10-.10*i,-.90);d/=np.linalg.norm(d);l=(.155-.012*i)*L;o.append(blade([p,p+d*l*.5+A_(.018,0,0),p+d*l],.052,('hair','acc','x2')[(i+r)%3],'head',.016,(1,.1,.3),6,.5,.72))
    return two(o)
def q_bib(S):
    o=[]
    for r in range(2):
        k=11-r
        for i in range(k): a=-1.25+2.5*i/(k-1);d=A_(math.sin(a),0,math.cos(a));b=A_(0,.045-.075*r,-.045)+d*A_(.135,0,.150);o.append(blade([b,b+d*.055+A_(0,-.05,0),b+d*.045+A_(0,-.135,0)],.036,'x3' if (i+r)%2 else 'x4','spine!',.013,d,6,.6,.75))
    return o
# ---------- grael ----------
def gem(b,d,L,r,ra='acc',rb='acc2',joint='head',m=6,tw=.3):
    # a cut stone: a dark body and a bright point
    R=basis(d);b=np.array(b,float);ring=lambda q,h:[b+R.T@A_(math.cos(tw+2*math.pi*i/m)*q,math.sin(tw+2*math.pi*i/m)*q,h) for i in range(m)];A,B=ring(r*.86,0),ring(r,L*.52);T=b+R.T@A_(r*.12,0,L);out=[]
    def flat(Q,role):
        V=[];F=[]
        for q in Q: k=len(V);V+=q;F+=[(k,k+1,k+2)]+([(k,k+2,k+3)] if len(q)==4 else [])
        V=np.array(V,np.float32);F=np.array(F,np.int32);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];c=np.array(b+R.T@A_(0,0,L*.4))
        if ((V[F].mean(1)-c)*n).sum()<0: F=F[:,::-1];n=-n
        N=np.zeros_like(V)
        for t,q in zip(F,n): N[t]=q
        return (V,N,np.ones((len(V),3),np.float32),F,role,joint)
    return [flat([[A[i],A[(i+1)%m],B[(i+1)%m],B[i]] for i in range(m)],ra),flat([[B[i],B[(i+1)%m],T] for i in range(m)],rb)]
def rock(c,hf,n,t,role='skin',joint='head',seed=1,cut=3,r=.020):
    # one worked stone: a box with its corners knocked off, flat-sided
    g=np.random.default_rng(seed);B=Soft();R=basis(n,t);c=np.array(c,float);B.add(2,[*c,*hf,*R.ravel(),r],0)
    for i in range(cut): s=A_(g.choice([-1,1]),g.choice([-1,1]),g.uniform(.2,1.));d=s*A_(1,1,1)+g.uniform(-.35,.35,3);d=R.T@(d/np.linalg.norm(d));p=c+R.T@(s*np.array(hf)*g.uniform(.72,.86));B.add(4,[*d,float(d@p)],.004,2)
    m=max(hf)*1.5;p=blob(B,c-m,c+m,max(.0085,min(hf)*.26),role,joint,ao=0,under=0.);return facet(p)
def facet(p,k=.42):
    # flat sides: every corner takes the lean of the side it lies on
    V,N,C,F,r,j=p;import pyfqmr;m=pyfqmr.Simplify();m.setMesh(V.astype(np.float64),F.astype(np.int32));m.simplify_mesh(target_count=44,aggressiveness=4,preserve_border=False,verbose=False);v,f,_=m.getMesh();P=v[f].reshape(-1,3).astype(np.float32);f=np.arange(len(P)).reshape(-1,3).astype(np.int32);n=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];c=V.mean(0)
    if ((P[f].mean(1)-c)*n).sum()<0: f=f[:,::-1];n=-n
    return (P,np.repeat(n,3,0).astype(np.float32),np.ones((len(P),3),np.float32),f,r,j)
def g_stones(S,style='slabs',f=0):
    o=[];L=[((.150,.668,.330),(.128,.040,.056),(.10,.10,1),(-.30,1,0),'skin'),((.372,.660,-.030),(.105,.165,.052),(1,.1,.10),(0,1,0),'horn'),((.366,.395,.065),(.085,.105,.046),(1,-.1,.30),(.1,1,.1),'hair'),((.300,.180,.150),(.080,.085,.045),(1,-.2,.55),(.2,1,0),'skin'),((.290,.830,.165),(.085,.095,.050),(.7,.6,.35),(0,1,-.3),'hair')]
    if style in('slabs','crystal','moss'): L+=[((.155,.935,-.050),(.135,.150,.045),(.15,1,.05),(0,0,1),'hair'),((.330,.560,-.250),(.100,.150,.050),(.8,.1,-.6),(0,1,0),'skin')]
    if not f: L+=[((.075,.050,.255),(.052,.062,.046),(.2,-.25,1),(.1,1,0),'skin'),((.165,.085,.215),(.050,.066,.044),(.5,-.2,.8),(-.1,1,0),'hair'),((.235,.115,.120),(.050,.066,.044),(.9,-.2,.4),(-.1,1,0),'skin')]
    for i,(c,hf,n,t,ro) in enumerate(L): p=rock(c,hf,n,t,ro,'head',i+3);o+=[p,mir(p)]
    if not f: o.append(rock((0,.020,.262),(.046,.058,.046),(0,-.2,1),(0,1,0),'hair','head',21))
    if style in('slabs',): 
        for b,d,l,r in (((-.150,.930,.110),(-.45,1,.10),.215,.062),((.030,.945,.160),(.10,1,.15),.115,.050),((-.245,.905,.010),(-.8,.8,0),.105,.042)): o+=gem(b,d,l,r)
    if style=='crystal':
        for b,d,l,r in (((.0,.930,.050),(0,1,.02),.300,.066),((.115,.925,.020),(.45,1,0),.235,.056),((-.115,.925,.020),(-.45,1,0),.235,.056),((.200,.900,-.070),(.9,1,-.2),.165,.045),((-.200,.900,-.070),(-.9,1,-.2),.165,.045),((.0,.930,-.120),(0,1,-.5),.190,.050)): o+=gem(b,d,l,r)
    if style=='ridge':
        for i in range(6): f_=i/5;a=math.radians(52+108*f_);d=A_(0,math.sin(a),math.cos(a));o.append(rock(A_(0,.58,-.045)+d*(.385+.03*math.sin(math.pi*f_)),(.040,.062,.085+.03*math.sin(math.pi*f_)),d+A_(0,.1,-.2),(0,math.cos(a),-math.sin(a)),'horn' if i%2 else 'hair','head',30+i))
    if style=='moss': o+=[(v,n,c,t,'x1','head') for v,n,c,t,_,_ in moss(S,role='x1')]
    return o
# ---------- troll kin ----------
def t_ears(S,L=1.,droop=0.,w=.125): return wedge(S,.600,-.060,.400*L,.100*L,.10,w,'acc',droop=droop*L,thick=.024)
def t_tusks(S,L=1.,x=.225,band=True):
    z=fz(S,x,.215)-.030;P=[(x-.010,.180,z-.030),(x+.012,.260,z+.050),(x+.018,.330+.03*L,z+.058),(x-.002,.330+.155*L,z+.020)];o=split(P,[.046*L**.3,.044*L**.4,.030*L**.5,.004],.36,'horn','horn','jaw')
    if band: c=cr(np.array(P,np.float32),18);o.append(ring_(c[7],c[8]-c[6],.0385*L**.4,.0105,'acc','jaw' and 20,8,joint='jaw'))
    return two(o)
def t_beard(S): return [ball((x,y,z),r,'hair','jaw',rr=(r*.95,r*1.25,r*.9)) for x,y,z,r in ((0,.030,.300,.055),(.082,.045,.275,.046),(-.082,.045,.275,.046),(.045,-.025,.262,.042),(-.045,-.025,.262,.042))]
def t_mane(S,style='quiff'):
    H=lambda c,rr,rot=(0,0,0),ro='hair':soft(lambda B:B.ell(c,rr,0,rot=rot),A_(*c)-max(rr)*1.1,A_(*c)+max(rr)*1.1,.016,ro,'hair')
    if style=='quiff': return [H((0,.985,.115),(.105,.130,.175),(-.5,0,0)),H((0,1.000,-.120),(.120,.085,.200)),H((0,.900,-.330),(.110,.110,.130))]+two([H((.150,.945,.040),(.105,.075,.210),(-.2,.15,-.4)),H((.265,.840,-.090),(.070,.120,.190),(0,0,.2)),H((.175,.880,-.300),(.095,.120,.120)),H((.300,.690,-.180),(.055,.110,.110))])
    if style=='bun': return [H((0,1.150,-.140),(.135,.125,.135)),H((0,.945,.060),(.205,.070,.190),(-.25,0,0)),H((0,.900,-.260),(.215,.140,.170))]+two([H((.205,.870,.030),(.100,.100,.200),(0,.1,-.5)),H((.300,.720,-.140),(.052,.120,.130)),H((.230,.700,-.300),(.090,.150,.090))])
    return [blade([b,b+A_(0,.12,-.02),b+A_(0,.20,-.14)],.062,'hair','hair',.030,(1,0,.1),8,.7,.85) for b in [crown(S,0,z,-.03) for z in (.18,.08,-.02,-.12,-.22,-.30)]]
# ---------- treant ----------
def tr_crown(S,style='branch',seed=3):
    g=np.random.default_rng(seed);o=[]
    for i in range(17):      # the broken rim of the stump
        a=2*math.pi*(i+.3)/17;d=A_(math.sin(a),0,math.cos(a));r=.372;p=d*r+A_(0,.80,-.015);h=(.135 if abs(d[0])>.25 or d[2]<0 else .100)+g.uniform(.0,.075);o.append(rod([p-A_(0,.10,0),p+A_(0,h*.5,0)+d*.004,p+A_(0,h,0)+d*.010],[.046,.043,.020],'skin' if i%3 else 'x3','hair',6,6))
    o.append(soft(lambda B:B.ell((0,.905,-.015),(.345,.028,.345),0),(-.38,.86,-.38),(.38,.95,.36),.020,'x3','hair'))
    ros=('hair','acc2','x1');E=[]
    if style in('branch','bare','blossom'):
        for sd in (1,-1):
            q=lambda x,y,z:A_(sd*x,y,z);o.append(rod([q(.23,.86,-.05),q(.33,1.02,-.06),q(.45,1.14,-.05),q(.50,1.30,-.07)],[.046,.040,.028,.012],'skin','hair',12,8));o.append(rod([q(.36,1.05,-.06),q(.50,1.10,-.03),q(.62,1.12,-.02)],[.028,.022,.009],'skin','hair',8,7));o.append(rod([q(.42,1.11,-.055),q(.37,1.22,-.02),q(.35,1.33,.0)],[.022,.017,.008],'skin','hair',8,6));E+=[q(.50,1.30,-.07),q(.62,1.12,-.02),q(.35,1.33,.0)]
        if style!='bare':
            for i,e in enumerate(E):
                k=6
                for j in range(k): a=2*math.pi*j/k+i;d=A_(math.cos(a),.35+.5*math.sin(a),.25*math.sin(a*2)+.15);d/=np.linalg.norm(d);l=(.165 if style=='branch' else .085)*g.uniform(.85,1.15);o.append(blade([e,e+d*l*.45+A_(0,0,.012),e+d*l],.052 if style=='branch' else .040,ros[(i+j)%3] if style=='branch' else 'acc2','hair',.010,(0,.1,1),6,.30,.95 if style=='branch' else .35))
                if style=='blossom': o.append(ball(e+A_(0,0,.02),.026,'x1','hair'))
    if style in('branch','leafy','blossom'):
        for i in range(9 if style!='leafy' else 34):
            a=g.uniform(0,6.28);r=.30*math.sqrt(g.uniform(.05,1));b=A_(math.sin(a)*r,.90,math.cos(a)*r-.02);d=A_(math.sin(a)*.6,1.,math.cos(a)*.6+.15)+g.uniform(-.25,.25,3);d/=np.linalg.norm(d);l=g.uniform(.16,.25)*(1 if style!='leafy' else 1.25);o.append(blade([b,b+d*l*.5+A_(0,.01,.01),b+d*l],.060,ros[i%3] if style!='blossom' else ('x4','acc2')[i%2],'hair',.011,(math.sin(a+1),.1,math.cos(a+1)),7,.35,.9))
    if style=='willow':
        for i in range(30):
            a=2*math.pi*i/30;d=A_(math.sin(a),0,math.cos(a));fr=d[2]>.35;l=.16 if fr else .62;p=d*.36+A_(0,.96,-.015);P=[d*.12+A_(0,.98,-.015),p+A_(0,.05,0),p+d*.075+A_(0,-.10,0),p+d*.085+A_(0,-l,0)];c=cr(np.array(P,np.float32),14);o.append(rod(P,[.014,.012,.009,.004],'x4','hair',9,5))
            for m in range(3,14):
                s=1 if m%2 else -1;t=np.cross(d,[0,1,0]);o.append(blade([c[m],c[m]+(t*s*.5+A_(0,-.5,0)+d*.2)*.05,c[m]+(t*s*.7+A_(0,-1.2,0)+d*.2)*.06],.020,('x4','x1')[(i+m)%2],'hair',.006,d,4,.4,.9))
    if style=='pine':
        for r in range(6):
            k=15-2*r
            for i in range(max(1,k)): a=2*math.pi*(i+.5*(r%2))/max(1,k);d=A_(math.sin(a),0,math.cos(a));R=.40*(1-r/6.2);b=d*R*.35+A_(0,.93+.115*r,-.015);o.append(blade([b,b+d*R*.55+A_(0,.02,0),b+d*R*1.05+A_(0,-.075,0)],.078*(1-.08*r),('x4','x1')[(i+r)%2],'hair',.018,(0,1,.1),6,.6,.85))
        o.append(blade([A_(0,1.50,-.015),A_(0,1.60,-.015),A_(0,1.70,-.015)],.040,'x4','hair',.030,(0,0,1),6,.8,.95))
    if style in('branch','leafy'):      # toadstools
        for x,z,s in ((.04,.13,1.),(.17,.05,.72),(-.16,.17,.62)):
            y=.93;o.append(rod([(x,y,z),(x,y+.085*s,z)],[.024*s,.021*s],'fix','hair',4,8,False));o.append(soft(lambda B:(B.ell((x,y+.085*s,z),(.095*s,.075*s,.095*s),0),B.box((x,y+.045*s,z),(.2,.045*s,.2),.006,op=1,r=.002)),(x-.12*s,y+.05*s,z-.12*s),(x+.12*s,y+.18*s,z+.12*s),.013*s,'hair','hair'))
            for i in range(5): a=i*2.4;q=A_(x+math.cos(a)*.052*s,y+.140*s-(.0 if i else -.012*s),z+math.sin(a)*.052*s);o.append(ball(q,.013*s,'fix','hair',.006))
    return o
def tr_ears(S):
    o=[]
    for y,l,u in ((.470,.185,.20),(.405,.125,-.25)): r=side(S,y,.02,-.02);o.append(blade([r,r+A_(l*.5,l*u*.5+.02,.03),r+A_(l,l*u,.03)],.058*l/.185,'x4','ear',.010,(0,.15,1),7,.25,.95))
    return two(o)
def tr_planks(S,seed=5):
    g=np.random.default_rng(seed);o=[]
    for i in range(7): a=math.radians(74+i*17.5);d=A_(math.sin(a),0,math.cos(a));r=.360;y0=.10+g.uniform(0,.10);y1=.66+g.uniform(0,.16);p=d*r+A_(0,0,-.012);o.append(rod([p*A_(.90,1,.90)+A_(0,y0,0),p*A_(1.02,1,1.02)+A_(0,(y0+y1)/2,0),p*A_(1.10,1,1.10)+A_(0,y1,0)],[.012,.030,.008],'x3' if i%2 else 'skin','head',9,6))
    return two(o)
# ---------- varr ----------
def v_ears(S,L=1.,w=.115,up=.10): return wedge(S,.640,-.060,.310*L,up*L,.06,w,'x1',thick=.026)
def v_horns(S,style='stag',size=1.):
    x,z=.165,.000;r=crown(S,x,z,-.04);s=size;q=lambda *a:r+A_(*a)*s;o=[];hh=lambda P,R,k=.60:split(P,R,k,'horn','x2','head',10,20)
    if style=='bull': o+=hh([r,q(.11,.04,.0),q(.24,.10,.03),q(.31,.24,.05),q(.29,.37,.05)],[.068*s,.064*s,.054*s,.036*s,.006*s])
    elif style=='ram': o+=hh([r,q(.13,.10,-.09),q(.25,.02,-.18),q(.29,-.16,-.15),q(.28,-.28,.0),q(.32,-.26,.13),q(.38,-.14,.15)],[.080*s,.080*s,.072*s,.060*s,.046*s,.030*s,.008*s],.70)
    elif style=='goat': o+=hh([r,q(.03,.17,-.01),q(.07,.31,-.08),q(.12,.40,-.21),q(.15,.38,-.34)],[.062*s,.058*s,.049*s,.033*s,.006*s])
    elif style=='stag':
        o+=hh([r,q(.07,.14,-.03),q(.17,.27,-.05),q(.23,.43,-.02),q(.20,.60,.02)],[.046*s,.040*s,.033*s,.025*s,.006*s],.72)
        for a,b,c in (((.055,.11,-.025),(.07,.19,.06),(.06,.29,.11)),((.155,.25,-.05),(.27,.32,-.06),(.37,.43,-.06)),((.225,.41,-.02),(.31,.49,-.02),(.36,.60,-.01))): o+=split([q(*a),q(*b),q(*c)],[.030*s,.022*s,.004*s],.55,'horn','x2','head',8,10)
    elif style=='crown':
        for dx,dz,h in ((-.02,.05,.20),(.030,-.04,.27),(.072,-.15,.25),(.088,-.26,.18)): p=crown(S,x+dx,z+dz,-.03);o+=split([p,p+A_(.035,h*.5,-.02)*s,p+A_(.050,h,-.07)*s],[.044*s,.034*s,.004*s],.55,'horn','x2','head',9,10)
    elif style=='broken':
        for sd,full in ((1,0),(-1,1)):
            m=lambda P:[p*A_(sd,1,1) for p in P]
            if full: o+=split(m([r,q(.03,.13,.0),q(.06,.27,-.01),q(.05,.42,.02)]),[.066*s,.060*s,.046*s,.007*s],.62,'horn','x2','head',10,16)
            else: o+=[rod(m([r,q(.02,.07,.0),q(.03,.12,.0)]),[.066*s,.062*s,.056*s],'horn','head',6,10,False),ball((q(.031,.125,.0)*A_(sd,1,1)),.056*s,'x2','head',rr=(.056*s,.022*s,.056*s))]
        return o
    elif style=='nub': o+=split([r,q(.02,.07,-.01),q(.03,.13,-.03)],[.052*s,.040*s,.010*s],.5,'horn','x2','head',9,8)
    return two(o)
def v_cheeks(S,L=1.):
    o=[]
    for i,(y,z,a,l) in enumerate(((.400,.050,.05,.165),(.325,.060,-.30,.175),(.245,.075,-.62,.150))): r=side(S,y,z,-.030);d=A_(math.cos(a),math.sin(a),-.30);d/=np.linalg.norm(d);o.append(blade([r,r+d*l*L*.5+A_(0,.012,0),r+d*l*L],.060,'acc','head',.030,(.2,.1,1),7,.75,.9))
    return two(o)
def v_mane(S,L=1.):
    o=[]
    for i in range(7):
        x=(i-3)*.072;a0=math.radians(54+4*abs(i-3));P=[]
        for t,h in ((0,-.01),(.30,.050*L),(.65,.060*L),(1.,.015)): a=a0+(math.radians(158)-a0)*t;d=A_(0,math.sin(a),math.cos(a));p=A_(x*(1+.3*t),.560,-.045)+d*(.37*math.sqrt(max(.2,1-(x/.42)**2))+h);P.append(p)
        P[-1]=P[-1]+A_(0,.0,-.05*L);o.append(blade(P,.047,'hair' if i%2==0 else 'acc2','hair',.036,(x*2,1,.1),12,.75,.55))
    return o
def fluff(S,role='acc',L=1.,k=13,y=.00,r=.150,w=.060,rows=2,two_=None,z=-.075,h=.024):
    # a thick collar of tufts
    o=[]
    for q in range(rows):
        for i in range(k): a=2*math.pi*(i+.5*q)/k;d=A_(math.sin(a),0,math.cos(a));b=A_(0,y+.060*q,z)+d*(r-.030*q);l=.165*L*(1-.15*q);o.append(blade([b,b+d*l*.60+A_(0,-.030,0),b+d*l*.78+A_(0,-l*.75,0)],w,role if not two_ or (i+q)%2 else two_,'spine',h,d+A_(0,.6,0),7,.65,.6))
    return o
# ---------- sallow, goblin ----------
def s_ears(S,L=1.,up=.40,w=.066,back=.16,droop=0.): return wedge(S,.450,-.050,.300*L,.300*up*L,back*L,w,'acc',droop=droop,inw=.52,thick=.017)
def go_ears(S,L=1.,w=.150,up=.24,droop=0.): return wedge(S,.500,-.060,.500*L,.500*up*L,.10,w,'acc',droop=droop*L,thick=.024)
def teeth(S,x,y,L=1.,up=True,r=.017,joint=None):
    p=A_(x,y,fz(S,x,y));s=1 if up else -1;return two([rod([p+A_(0,-s*.012,-.020),p+A_(0,s*.022*L,.010),p+A_(.002,s*.062*L,.002)],[r,r*.86,.002],'horn',joint or ('jaw' if up else 'head'),7,8)])
# ---------- shellhome ----------
def m_fins(S,L=1.,n=5,sw=0.):
    o=[]
    for i in range(n): a=.95-1.75*i/(n-1)+sw;l=.300*L*(1-.10*abs(i-1.6));r=side(S,.485-.020*i,-.050,-.03);d=A_(math.cos(a)*.92,math.sin(a),-.30);d/=np.linalg.norm(d);o.append(blade([r,r+d*l*.42,r+d*l],.036,'acc' if i%2==0 else 'acc2','ear',.013,(.1,0,1),8,.7,.95))
    return two(o)
def m_crest(S,L=1.):
    o=[]
    for i in range(8): f=i/7;a=math.radians(78+112*f);d=A_(0,math.sin(a),math.cos(a));p=A_(0,.60,-.055)+d*.55;w=p[None].astype(np.float32)
    for i in range(8):
        f=i/7;a=math.radians(78+112*f);d=A_(0,math.sin(a),math.cos(a));w=(A_(0,.60,-.055)+d*.62)[None].astype(np.float32)
        for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]+.01,-.05,.05)*.8
        l=(.155*math.sin(math.pi*(.25+.65*f)))*L;g=d+A_(0,.15,-.35);g/=np.linalg.norm(g);o.append(blade([w[0],w[0]+g*l*.55,w[0]+g*l+A_(0,0,-.02)],.044,'acc' if i%2 else 'acc2','hair',.012,(1,0,0),7,.8,.95))
    return o
# ---------- kobold ----------
def k_horns(S,style='back',s=1.):
    r=crown(S,.165,-.020,-.05);q=lambda *a:r+A_(*a)*s;o=[]
    PP={'back':([r,q(.035,.12,-.02),q(.085,.25,-.07),q(.13,.36,-.15)],[.072*s,.063*s,.046*s,.006*s]),'bull':([r,q(.11,.05,.0),q(.23,.12,.01),q(.28,.26,.03)],[.070*s,.062*s,.046*s,.006*s]),'ram':([r,q(.12,.09,-.09),q(.22,.02,-.18),q(.26,-.13,-.15),q(.25,-.23,-.01),q(.30,-.21,.10)],[.074*s,.072*s,.062*s,.050*s,.034*s,.006*s]),'nub':([r,q(.015,.06,-.01),q(.03,.12,-.03)],[.056*s,.044*s,.008*s])}
    if style=='crown':
        for dx,dz,h in ((-.03,.03,.17),(.02,-.05,.25),(.05,-.15,.21)): p=crown(S,.150+dx,dz,-.04);o+=split([p,p+A_(.03,h*.5,-.03),p+A_(.045,h,-.09)],[.046,.036,.004],.52,'hair','horn','head',9,10)
        return two(o)
    P,R=PP[style];o+=split(P,R,.52,'hair','horn','head',10,18);c=cr(np.array(P,np.float32),18);o.append(ring_(c[9],c[10]-c[8],float(np.interp(9/17,np.linspace(0,1,len(R)),R))*1.02,.013*s,'x1',m=18,k=8));return two(o)
def k_fans(S,L=1.,n=6):
    o=[]
    for lay,(ro,l0,z) in enumerate((('acc',.270,-.100),('hair',.330,-.150))):
        for i in range(n): a=.95-1.70*(i+.5*lay)/(n-1);l=l0*L*(1-.09*abs(i-2));r=side(S,.640-.052*i,z,-.03);d=A_(math.cos(a)*.86,math.sin(a),-.52);d/=np.linalg.norm(d);o.append(blade([r,r+d*l*.42,r+d*l],.038,ro,'ear',.014,(.3,0,1),7,.8,.95))
    return two(o)
def k_spikes(S,L=1.,n=6):
    o=[]
    for i in range(n):
        f=i/(n-1);a=math.radians(62+116*f);d=A_(0,math.sin(a),math.cos(a));w=(A_(0,.62,-.075)+d*.60)[None].astype(np.float32)
        for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]+.02,-.05,.05)*.8
        l=(.175 if i==1 else .135-.055*f)*L;g=d+A_(0,.1,-.40);g/=np.linalg.norm(g);b=w[0].astype(float);o+=gem(b,g,l,.044*(1-.35*f),'acc','acc','head',4,.78)
    return o
# ---------- bee, moth ----------
def b_feelers(S,style='club',L=1.,ra='acc',rb='acc2'):
    r=crown(S,.115,.075,-.02);q=lambda *a:r+A_(*a)*L;o=[]
    if style=='club': P=[r,q(.030,.110,.010),q(.050,.215,.020),q(.110,.275,.050),q(.165,.300,.075)];o+=[rod(P,[.0190,.0175,.0165,.0155,.0150],ra,'ant',14,8,False),ball(q(.185,.318,.085),.050*L**.5,ra,'ant'),ball(q(.205,.332,.112),.034*L**.5,rb,'ant')]
    elif style=='curl': o+=[rod([r,q(.03,.18,.05),q(.07,.33,.05),q(.13,.41,-.01),q(.17,.37,-.08),q(.14,.31,-.07)],[.018,.016,.015,.014,.012,.009],ra,'ant',20,8),ball(q(.138,.305,-.072),.020,rb,'ant')]
    elif style=='thin': o+=[rod([r,q(.05,.19,.02),q(.13,.35,-.02),q(.25,.44,-.10)],[.0165,.014,.011,.005],ra,'ant',14,7)]
    elif style=='feather':
        P=[r,q(.050,.130,.010),q(.130,.270,.000),q(.215,.400,-.030)];o.append(rod(P,[.021,.018,.014,.006],ra,'ant',14,8));c=cr(np.array(P,np.float32),13);T=np.gradient(c,axis=0)
        for i in range(2,13):
            t=T[i]/np.linalg.norm(T[i]);u=np.cross(t,[0,0,1.]);u/=np.linalg.norm(u);l=(.130*math.sin(math.pi*min(1,i/12.5)**.7)+.030)*L
            for sd in (1,-1): o.append(rod([c[i],c[i]+(u*sd*.7+t*.55)*l*.55,c[i]+(u*sd*.9+t*.85)*l],[.0125,.0100,.0020],rb if i%2 else ra,'ant',5,5))
    return two(o)
def tufts(S,style='bee'):
    # smooth lobes of hair, as the first designs had them
    H=lambda c,rr,rot=(0,0,0),ro='hair':soft(lambda B:B.ell(c,rr,0,rot=rot),A_(*c)-max(rr)*1.1,A_(*c)+max(rr)*1.1,.017,ro,'hair')
    if style=='bee': return [H((0,.930,.085),(.150,.075,.200),(-.35,0,0)),H((0,.890,-.200),(.240,.130,.220))]+two([H((.180,.880,.110),(.125,.085,.180),(-.3,.2,-.5)),H((.310,.740,-.050),(.090,.140,.180),(0,0,.35)),H((.330,.560,-.140),(.070,.130,.140)),H((.220,.620,-.320),(.130,.170,.110))])
    if style=='moth': return stripes(S)
    return [H((0,.945,.060),(.075,.085,.250),(-.30,0,0),'hair'),H((0,.860,-.260),(.150,.150,.170),(0,0,0),'acc')]+two([H((.115,.935,.040),(.070,.085,.245),(-.28,.12,-.25),'acc'),H((.215,.880,.010),(.072,.095,.235),(-.2,.15,-.55),'hair'),H((.300,.780,-.040),(.075,.120,.210),(0,.1,-.2),'acc'),H((.345,.600,-.070),(.055,.150,.120),(0,0,.1),'hair'),H((.200,.720,-.300),(.140,.190,.110),(0,0,0),'hair')])
# ---------- mushroom ----------
def mu_cap(S,style='cone',size=1.,spots=11,seed=5):
    r=np.random.default_rng(seed);z0=-.020;pr={'cone':[(0,1.560),(.075,1.545),(.150,1.460),(.245,1.260),(.360,1.055),(.500,.895),(.585,.835)],'dome':[(0,1.330),(.180,1.310),(.350,1.215),(.480,1.060),(.555,.900),(.580,.830)],'flat':[(0,1.110),(.230,1.105),(.450,1.055),(.630,.960),(.725,.870),(.735,.835)],'bell':[(0,1.420),(.150,1.400),(.280,1.300),(.360,1.120),(.400,.950),(.470,.840),(.560,.775)],'wide':[(0,1.270),(.200,1.250),(.420,1.150),(.600,1.000),(.715,.880),(.745,.830)]}[style];m=30;P=cr(np.array([(a,b,0) for a,b in pr],np.float32),15);sz=size;dy=-.110
    def surf_(i,t,o=0.): k=int(min(len(P)-2,i));q=P[k]+(P[k+1]-P[k])*(i-k);w=1+.020*math.sin(3*t+1)+.014*math.sin(5*t);return A_(math.sin(t)*(q[0]*sz+o)*w,dy+.80+(q[1]-.80)*sz**.6,z0+math.cos(t)*(q[0]*sz+o)*w)
    def lathe(rows,role,joint='hair',flip=False):
        V=np.array([p for R in rows for p in R],np.float32);n=len(rows[0]);F=[]
        for i in range(len(rows)-1):
            for j in range(n): a=i*n+j;b=i*n+(j+1)%n;F+=[(a,a+n,b+n),(a,b+n,b)]
        F=np.array(F,np.int32);N=smooth(V,F);c=np.array([0,dy+1.0,z0]);
        if ((V-c)*N).sum()*(-1 if flip else 1)<0: F=F[:,::-1];N=-N
        return (V,N,np.ones((len(V),3),np.float32),F,role,joint)
    T=[2*math.pi*j/m for j in range(m)];k1=11.2;o=[lathe([[surf_(i,t) for t in T] for i in np.linspace(0,k1,12)],'hair'),lathe([[surf_(i,t) for t in T] for i in (k1,12.6,14)]+[[surf_(14,t)*A_(1.012,1,1.012)+A_(0,-.022,0) for t in T],[surf_(14,t)*A_(.965,1,.965)+A_(0,-.040,0) for t in T]],'acc')]
    n=60;e=P[-1];R=[]
    for q,h in ((.955,-.036),(.72,.020),(.50,.052)): R.append([A_(math.sin(2*math.pi*j/n)*e[0]*sz*q,dy+.80+(e[1]-.80)*sz**.6+h-(.016 if j%2 else 0)*(q>.6),z0+math.cos(2*math.pi*j/n)*e[0]*sz*q) for j in range(n)])
    o.append(lathe(R,'x1',flip=True))
    for i in range(spots):
        f=.10+.80*((i+.5)/spots)**.8;a=i*2.399+r.uniform(-.25,.25);p=surf_(f*k1,a);p2=surf_(f*k1+.3,a);p3=surf_(f*k1,a+.05);nn=np.cross(p2-p,p3-p);nn/=np.linalg.norm(nn);nn=nn if nn@(p-A_(0,1.0+dy,z0))>0 else -nn;q=(.034+.026*r.random())*sz**.5;t1=np.cross(nn,[0,1,.1]);t1/=np.linalg.norm(t1);t2=np.cross(nn,t1);V=[p+nn*.016]+[p+(t1*math.cos(b)*.72+t2*math.sin(b)*.72)*q+nn*.012 for b in np.linspace(0,2*math.pi,12)[:-1]]+[p+(t1*math.cos(b)+t2*math.sin(b))*q-nn*.004 for b in np.linspace(0,2*math.pi,12)[:-1]];k=11;F=[(0,1+j,1+(j+1)%k) for j in range(k)]+[x for j in range(k) for x in ((1+j,1+k+j,1+k+(j+1)%k),(1+j,1+k+(j+1)%k,1+(j+1)%k))];V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
        if (N@nn).mean()<0: F=F[:,::-1];N=-N
        o.append((V,N,np.ones((len(V),3),np.float32),F,'acc2','hair'))
    return o
def mu_knobs(S): r=side(S,.400,-.010,.0);return two([rod([r-A_(.02,0,0),r+A_(.040,.010,0)],[.018,.016],'skin','ear',4,7,False),ball(r+A_(.070,.010,0),.050,'acc','ear')])
# ---------- clockwork ----------
def c_ears(S,style='disc'):
    r=side(S,.470,-.020,-.010);o=[disc(r,(1,0,0),.135,.040,role='acc',m=26,teeth=0 if style=='disc' else 9),disc(r+A_(.036,0,0),(1,0,0),.088,.024,role='horn',m=22),ball(r+A_(.062,0,0),.022,'acc2','head',rr=(.014,.026,.026))];return two([(v,n,np.ones_like(c),f,ro,j) for v,n,c,f,ro,j in o])
def c_top(S,style='crown'):
    o=[];n=36;rows=[]
    for h,k in ((.800,1.0),(.880,1.0),(.945,.86),(.975,.45),(.982,.0)): rows.append((h,k))
    # an enamel cap with a toothed edge
    V=[];F=[]
    for i,(y,k) in enumerate(((.775,1.),(.850,1.),(.915,.93),(.955,.72),(.978,.36),(.984,0.))):
        for j in range(n):
            t=2*math.pi*j/n;d=A_(math.sin(t),0,math.cos(t));yy=y-(.028 if i==0 and j%3==0 else 0);c=A_(0,min(yy,.90),-.02);w=(c+d*.75)[None].astype(np.float32)
            if k>=.99:
                for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]-.016,-.05,.05)*.8
                V.append(w[0])
            else:
                w=(A_(0,.90,-.02)+d*.75)[None].astype(np.float32)
                for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]-.016,-.05,.05)*.8
                V.append(A_(w[0][0]*k,y+.012,-.02+(w[0][2]+.02)*k))
    for i in range(5):
        for j in range(n): a=i*n+j;b=i*n+(j+1)%n;F+=[(a,a+n,b+n),(a,b+n,b)]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
    if ((V-np.array([0,.8,-.02],np.float32))*N).sum()<0: F=F[:,::-1];N=-N
    o.append((V,N,np.ones((len(V),3),np.float32),F,'hair','hair'));z=fz(S,0,.840)+.012;o+=gemflat((0,.850,z),.048,.090,'horn')
    if style=='crown':
        for x,h in ((0,.115),(.125,.075),(-.125,.075),(.230,.040),(-.230,.040)): y=.970-.35*x*x;o+=[rod([(x,y,-.02),(x,y+h,-.02)],[.026,.022],'horn','hair',4,10,False),ball((x,y+h+.026,-.02),.036,'x1','hair')]
    elif style=='gear': o+=[disc((0,.985,-.02),(0,1,0),.180,.045,teeth=10,role='horn',joint='hair'),disc((0,1.025,-.02),(0,1,0),.085,.030,role='acc2',joint='hair')]
    elif style=='bell': o+=[soft(lambda B:(B.chain([(0,1.010,-.02),(0,1.080,-.02),(0,1.130,-.02)],[.120,.080,.045],.03),),(-.15,.93,-.17),(.15,1.20,.13),.014,'horn','hair'),ball((0,1.190,-.02),.030,'x1','hair')]
    return o
def gemflat(c,w,h,role,joint='hair',d=.030):
    # a flat-cut diamond that lies on something
    c=A_(*c);Q=[A_(w,0,0),A_(0,h,0),A_(-w,0,0),A_(0,-h,0)];T=c+A_(0,0,d);V=[];F=[]
    for i in range(4): k=len(V);V+=[c+Q[i],c+Q[(i+1)%4],T];F.append((k,k+1,k+2))
    V=np.array(V,np.float32);F=np.array(F,np.int32);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.linalg.norm(n,axis=1)[:,None]
    if n[:,2].mean()<0: F=F[:,::-1];n=-n
    N=np.zeros_like(V)
    for t,q in zip(F,n): N[t]=q
    return [(V,N,np.ones((len(V),3),np.float32),F,role,joint)]
def c_visor(S,w=.017):
    # the frame round the glass
    P=[]
    for t in np.linspace(0,2*math.pi,49)[:-1]:
        c,s=math.cos(t),math.sin(t);k=(abs(c)**2.6+abs(s)**2.6)**(-1/2.6);x=.336*c*k;y=.445+.247*s*k;P.append((x,y,fz(S,x,y)+.002))
    return [(v,n,np.ones_like(c),f,'acc2',j) for v,n,c,f,r,j in [hoop(P,w,'acc2',k=8)]]
def gemdrop(S,y=.760): return gemflat((0,y,fz(S,0,y)+.010),.036,.070,'x2')

def stripes(S,n=9,ra='hair',rb='acc'):
    # the moth's hair: smooth lobes from the brow over the head to the nape, one light, one dark; two short ones before each ear
    o=[]
    for i in range(n):
        q=(i-(n-1)/2)/((n-1)/2);sp=math.radians(78*q);P=[]
        for t,h in ((0,-.012),(.10,.030),(.35,.040),(.70,.030),(1.,-.006)):
            a=math.radians(60-14*abs(q)**1.5)+(math.radians(196-8*abs(q))-math.radians(60-14*abs(q)**1.5))*t;d=A_(math.sin(sp)*(.35+.65*math.sin(max(0,min(math.pi,a)))**.6),math.sin(a)*math.cos(sp*.80),math.cos(a));d/=np.linalg.norm(d);c=A_(0,.54,-.03);w=(c+d*.70)[None].astype(np.float32)
            for _ in range(44): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]-h,-.05,.05)*.8
            P.append(w[0].astype(float))
        o.append(blade(P,.058,ra if i%2==0 else rb,'hair',.040,np.array(P[2])-A_(0,.54,-.03),14,.80,.60))
    for y,z,l,ro in ((.640,.115,.20,ra),(.600,.035,.25,rb)): r=side(S,y,z,-.004);o+=two([blade([r+A_(-.03,.10,-.01),r+A_(.022,.0,.0),r+A_(.004,-l*.62,.0),r+A_(-.020,-l,.012)],.050,ro,'hair',.034,(1,.1,.3),9,.7,.70)])
    return o
