# kin.py: the sixteen peoples: the shape of their heads (P for men, Q what differs for women), their ears, horns, gills and crests, and their colours
import sys;sys.path.insert(0,'/home/claude/hd/people')
from bits import *
def surf(S,x,y,z=1.0): return front(S,[x],[y],z)[0]
def side(S,y,z,off=0.):
    # the skin at the side of the head, at this height and depth
    w=np.array([[.6,y,z]],np.float32)
    for _ in range(40): D,_n=S.at(w,False);w[0,0]-=np.clip(D[0]-off,-.05,.05)*.8
    return w[0]
def crown(S,x,z,off=0.):
    w=np.array([[x,1.5,z]],np.float32)
    for _ in range(50): D,_n=S.at(w,False);w[0,1]-=np.clip(D[0]-off,-.05,.05)*.8
    return w[0]
# ---------- ears ----------
def ear_leaf(S,L=.40,w=.085,up=.35,backw=.25,droop=0.,y=.47,z=-.05,cup=1.,inner=1.,bend=0.):
    r=side(S,y,z,-.02);t=r+np.array([L,L*up,-L*backw]);return two([leafear(r,t,w,droop=droop,back=(.18,-.12,1.),bend=(0,bend,0),inner=inner)])
def ear_beast(S,L=.30,w=.095,y=.78,z=-.06,out=.65,fur=True):
    # set high on the head, pointed, furred inside
    r=side(S,y,z,-.03);t=r+np.array([L*out,L*.85,-.02]);e=leafear(r,t,w,back=(.25,0,1.),inner=.6);o=[e]
    if fur:
        d=(t-r)
        for i in range(5): a=r+d*(.10+.09*i)+np.array([.0,0,.030]);o.append(leaf([a+np.array([-.025+.012*i,0,.0]),a+d*.22+np.array([0,.02,.030]),a+d*.46+np.array([.01,.02,.012])],.026,'acc2',.010,flat=(.2,0,1),n=5,joint='ear'))
    return two(o)
def ear_fin(S,L=.34,n=5,y=.50,z=-.02,spread=1.0):
    # a fan of spines with skin between
    r=side(S,y,z,-.01);o=[];T=[]
    for i in range(n):
        a=(-.42+1.45*i/(n-1))*spread;l=L*(1-.10*abs(i-2.4)-.05*i%2);d=np.array([math.cos(a)*.80,math.sin(a),-.62*math.cos(a)]);d/=np.linalg.norm(d);P=[r+np.array([0,-.05+.026*i,0]),r+np.array([0,-.05+.026*i,0])+d*l*.5+np.array([.02,0,0]),r+np.array([0,-.05+.026*i,0])+d*l];T.append(cr(np.array(P,np.float32),7));o.append(tube(P,[.0125,.009,.003],'acc',7,5,joint='ear',c0=.95,c1=1.10))
    V=[];C=[];F=[]
    for s in (1,-1):      # the skin of the fin, seen from both sides
        b=len(V);rows=[]
        for i in range(n): rows.append([len(V)+k for k in range(7)]);V+=[q for q in T[i]];C+=[.80+.05*k for k in range(7)]
        for i in range(n-1):
            m=[]
            for k in range(7): q=(T[i][k]+T[i+1][k])/2;q=q-(q-r)*(.0+.16*(k/6)**2);m.append(len(V));V.append(q);C.append(.72+.04*k)
            for A,B in ((rows[i],m),(m,rows[i+1])):
                for k in range(6): F+=[(A[k],B[k],B[k+1]),(A[k],B[k+1],A[k+1])] if s>0 else [(A[k],B[k+1],B[k]),(A[k],A[k+1],B[k+1])]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F);C=np.repeat(np.array(C,np.float32)[:,None],3,1);o.append((V,N,C,F,'acc','ear'));return two(o)
# ---------- horns ----------
def horns(S,style='stag',size=1.,x=.155,z=.05):
    r=crown(S,x,z,-.03);s=size;o=[];q=lambda *a:r+np.array(a)*s
    if style=='ram': o.append(tube([r,q(.13,.10,-.10),q(.25,.02,-.20),q(.29,-.16,-.16),q(.27,-.28,.0),q(.31,-.26,.13),q(.36,-.15,.15)],[.070*s,.070*s,.064*s,.054*s,.042*s,.028*s,.008*s],'horn',26,9,.10,13))
    elif style=='bull': o.append(tube([r,q(.13,.03,.0),q(.26,.07,.05),q(.33,.20,.10),q(.32,.32,.11)],[.056*s,.054*s,.046*s,.030*s,.006*s],'horn',18,8,.05,8))
    elif style=='goat': o.append(tube([r,q(.03,.16,-.02),q(.07,.30,-.10),q(.11,.38,-.24),q(.14,.36,-.37)],[.052*s,.049*s,.041*s,.028*s,.006*s],'horn',22,8,.10,14))
    elif style=='stag':
        o.append(tube([r,q(.07,.13,-.05),q(.18,.26,-.07),q(.24,.42,-.02),q(.21,.58,.03)],[.036*s,.032*s,.027*s,.021*s,.006*s],'horn',18,7,.03,6))
        for a,b,c in (((.055,.10,-.045),(.07,.17,.05),(.06,.26,.10)),((.165,.24,-.07),(.27,.30,-.08),(.36,.41,-.08)),((.235,.39,-.03),(.31,.47,-.03),(.35,.57,-.02))): o.append(tube([q(*a),q(*b),q(*c)],[.024*s,.018*s,.004*s],'horn',8,6))
    elif style=='crown':
        for i,(dx,dz,h) in enumerate(((0,.04,.20),(.045,-.05,.26),(.085,-.15,.24),(.10,-.25,.18))): p=crown(S,x-.02+dx,z+dz,-.02);o.append(tube([p,p+np.array([.035,h*.5,-.02])*s,p+np.array([.050,h,-.07])*s],[.036*s,.028*s,.004*s],'horn',9,7,.05,3))
    elif style=='broken':
        o.append(tube([r,q(.13,.03,.0),q(.26,.07,.05),q(.33,.20,.10),q(.32,.32,.11)],[.056*s,.054*s,.046*s,.030*s,.006*s],'horn',18,8,.05,8));b=tube([r,q(.10,.02,.0),q(.16,.035,.015)],[.056*s,.054*s,.047*s],'horn',8,8,.05,3,tip=False)
        # the stump: closed with a rough end
        V,N,C,F,ro,j=b;e=V[-8:];k=e.mean(0)+np.array([.012,.004,.004]);V=np.concatenate([V,[k]]).astype(np.float32);F=np.concatenate([F,np.array([(len(V)-9+i,len(V)-9+(i+1)%8,len(V)-1) for i in range(8)],np.int32)]);n=smooth(V,F);n=n if ((V-V.mean(0))*n).sum()>0 else -n;return [o[0],mir((V,n.astype(np.float32),np.concatenate([C,[[.55,.55,.55]]]).astype(np.float32),F,ro,j))]
    elif style=='back': o.append(tube([r,q(.03,.08,-.10),q(.05,.13,-.24),q(.06,.20,-.36)],[.050*s,.045*s,.030*s,.005*s],'horn',14,8,.06,7))
    elif style=='nub': o.append(tube([r,q(.02,.06,-.01),q(.03,.11,-.03)],[.042*s,.032*s,.008*s],'horn',8,8,.04,3))
    return two(o)
def antennae(S,style='club',L=1.,x=.085,z=.13):
    r=crown(S,x,z,-.01);q=lambda *a:r+np.array(a)*L;o=[]
    if style=='club': o.append(tube([r,q(.03,.14,.03),q(.08,.25,.08),q(.13,.31,.16)],[.014,.012,.011,.013],'acc',12,6,joint='ant',tip=False));B=Soft();B.ell(tuple(q(.135,.315,.175)),(.034,.030,.034),0);c=q(.135,.315,.175);o.append(blob(B,c-.05,c+.05,.010,'acc','ant',ao=0))
    elif style=='thin': o.append(tube([r,q(.05,.18,.02),q(.13,.33,-.02),q(.24,.42,-.10)],[.012,.010,.008,.003],'acc',12,5,joint='ant'))
    elif style=='curl': o.append(tube([r,q(.03,.18,.05),q(.07,.33,.05),q(.13,.41,-.01),q(.17,.37,-.08),q(.14,.31,-.07)],[.014,.012,.011,.010,.009,.006],'acc',18,6,joint='ant'))
    elif style=='feather':
        P=[r,q(.06,.14,.03),q(.16,.30,.02),q(.27,.41,-.06)];o.append(tube(P,[.016,.013,.010,.004],'acc',12,6,joint='ant'));c=cr(np.array(P,np.float32),15);T=np.gradient(c,axis=0)
        for i in range(2,14):
            t=T[i]/np.linalg.norm(T[i]);u=np.cross(t,[0,0,1.]);u/=np.linalg.norm(u);l=.125*L*math.sin(math.pi*min(1,(i-1)/13)**.75)+.012
            for sd in (1,-1): o.append(leaf([c[i],c[i]+(u*sd*.6+t*.45)*l,c[i]+(u*sd*.95+t*.85)*l],.0135,'acc',.005,tone=.96+.10*(i%2),n=4,joint='ant'))
    return two(o)
def gills(S,L=1.,style='feather'):
    o=[]
    for i,(y,a) in enumerate(((.66,.80),(.50,.34),(.36,-.10))):
        r=side(S,y,-.10,-.02);l=(.34,.38,.32)[i]*L;d=np.array([math.cos(a),math.sin(a),-.34]);d/=np.linalg.norm(d);P=[r,r+d*l*.45+np.array([0,.015,0]),r+d*l+np.array([0,.06*L,-.01])];o.append(tube(P,[.030,.024,.007],'acc',9,7,c0=.72,c1=1.0,joint='ear'));c=cr(np.array(P,np.float32),12);T=np.gradient(c,axis=0)
        k=range(2,12) if style=='feather' else range(3,12,2)
        for m in k:
            t=T[m]/np.linalg.norm(T[m]);u=np.cross(t,[0,0,1.]);u/=np.linalg.norm(u);f=l*(.30 if style=='feather' else .36)*(1-.45*m/12)
            for sd in (1,-1): o.append(leaf([c[m],c[m]+(u*sd*.75+t*.45)*f*.6,c[m]+(u*sd*.85+t*1.0)*f],.021 if style=='feather' else .034,'acc',.010,tone=1.0+.10*(m%2),n=5,joint='ear',point=.8))
    return two(o)
# ---------- crests, caps, crowns: they stand where others have hair ----------
def crest(S,style='fan',L=1.,seed=3):
    r=np.random.default_rng(seed);u=lambda a,b:float(r.uniform(a,b));o=[]
    if style=='fan':
        for lay in (1,0):
            for i in range(9 if lay==0 else 8):
                f=(i+.5*lay)/8;a=math.radians(38+112*f);b=np.array([0,.60,-.055])+np.array([0,math.sin(a)*.38,math.cos(a)*.38]);l=(.34+.10*math.sin(math.pi*f))*L*(1 if lay==0 else .78);d=np.array([0,math.sin(a)*.95+.10,math.cos(a)*.72-.42]);d/=np.linalg.norm(d);sx=(.05*(1 if i%2 else -1)+u(-.02,.02));o.append(leaf([b,b+d*l*.5+np.array([sx,.02,.0]),b+d*l+np.array([sx*1.6,.0,-.06*L])],.050 if lay==0 else .046,'hair' if lay==0 else 'acc2',.013,tone=1+u(-.08,.08),flat=(1,0,.05),n=8,point=.75,root=.5,joint='hair'))
    elif style=='spike':
        for i in range(8):
            f=i/7;a=math.radians(44+128*f);b=np.array([0,.60,-.055])+np.array([0,math.sin(a)*.37,math.cos(a)*.38]);l=(.17+.12*math.sin(math.pi*min(1,f*1.3)))*L;d=np.array([0,math.sin(a)*.8+.3,math.cos(a)*.6-.55]);d/=np.linalg.norm(d)
            for sx in (.035,-.035): o.append(leaf([b+np.array([sx,0,0]),b+d*l*.5+np.array([sx*1.8,.01,0]),b+d*l+np.array([sx*2.4,0,-.02])],.044,'hair',.016,tone=1+u(-.1,.1),flat=(1,0,.1),n=6,point=.9,root=.6,joint='hair'))
    elif style=='plume':
        for i in range(7):
            sx=(i-3)/3;b=crown(S,sx*.10,.06,-.02);o.append(leaf([b,b+np.array([sx*.05,.17,.03])*L,b+np.array([sx*.13,.32,-.09])*L,b+np.array([sx*.20,.33,-.30])*L,b+np.array([sx*.23,.22,-.44])*L],.044,'hair' if i%2 else 'acc2',.012,tone=1+u(-.08,.08),flat=(0,1,.4),n=10,point=.6,root=.4,joint='hair'))
    elif style=='sleek':
        H=Hair(S,seed,8)
        for r_ in range(4):
            for i in range(9): a=-70+140*(i+.5*(r_%2))/8;H.lock(H.comb(a,34+13*r_,(0,.70,-.48),(.004,.030,.034,.02),at=(0,.25,.6,1.)),.062,.014,tone=1+u(-.08,.08),point=.7,root=.6)
        for i in range(5): sx=(i-2)/2;H.lock([('f',sx*.08,.80,-.40),('f',sx*.13,.74,-.52),('f',sx*.18,.62,-.66)],.050,.013,tone=1+u(-.08,.08),flat=(0,1,-.5),point=.7)
        o+=[(V,N,C,F,'hair','hair') for V,N,C,F,_,_ in H.out]
    return o
def beak(S,L=1.,hook=1.,deep=1.,style='hook'):
    # it covers what would be nose and mouth; the lower half moves with the jaw
    my=S.mouth[1];y0=my+.150;z0=surf(S,0,y0)[2]-.115;B=Soft();h=dict(hook=1.,long=.25,short=.7)[style]*hook;l=dict(hook=1.,long=1.75,short=.72)[style]*L
    B.chain([(0,y0+.030,z0),(0,y0+.020,z0+.120*l),(0,y0-.030,z0+.225*l),(0,y0-.075-.070*h,z0+.275*l)],[.150*deep,.108*deep,.062*deep,.014],.05,sq=.92,ax=(1,0,0));B.box((0,y0-.245,z0+.15),(.4,.195,.7),.022,op=1,r=.004);B.ell((.046*deep,y0+.050,z0+.150*l),(.014,.009,.024),.008,op=1,sym=1);B.swell((0,y0+.10,z0+.09),(.02,.06,.12),.010)
    u=blob(B,(-.2,y0-.20,z0-.17),(.2,y0+.22,z0+.33*l+.05),.0095,'horn','head',ao=.35);D=Soft();D.chain([(0,y0-.080,z0-.02),(0,y0-.085,z0+.115*l),(0,y0-.075,z0+.205*l)],[.108*deep,.074*deep,.018],.03,sq=.9,ax=(1,0,0));D.box((0,y0+.125,z0+.1),(.4,.180,.7),.014,op=1,r=.004);d=blob(D,(-.18,y0-.24,z0-.16),(.18,y0-.02,z0+.3*l),.0095,'horn','jaw',ao=.35);return [tint(u,lambda V,N:1.02-.35*np.clip((y0-.03-V[:,1])/.12,0,1)*(V[:,2]>z0+.2*l)),tint(d,lambda V,N:np.full(len(V),.84))]
def cap(S,style='dome',size=1.,spots=9,seed=5):
    # the mushroom folk's hat, which is part of them: the top takes the hair's colour, the frill beneath is pale
    r=np.random.default_rng(seed);z0=-.03;DY=crown(S,0,-.05)[1]-1.045;prof={'dome':[(0,1.42),(.16,1.40),(.32,1.32),(.46,1.18),(.55,1.02),(.58,.90),(.555,.845)],'flat':[(0,1.16),(.2,1.155),(.42,1.12),(.62,1.04),(.72,.95),(.735,.89),(.70,.855)],'cone':[(0,1.72),(.05,1.66),(.12,1.48),(.22,1.27),(.36,1.08),(.48,.93),(.485,.875),(.45,.850)],'bell':[(0,1.36),(.14,1.35),(.27,1.27),(.36,1.12),(.40,.95),(.47,.82),(.56,.735),(.57,.70),(.54,.690)],'wide':[(0,1.22),(.10,1.24),(.26,1.22),(.48,1.12),(.70,.93),(.80,.80),(.795,.760),(.76,.750)]}[style]
    m=26;P=cr(np.array([(a,b,0) for a,b in prof],np.float32),15);V=[];F=[]
    for i,(q,h,_) in enumerate(P):
        for j in range(m): t=2*math.pi*j/m;w=1+.022*math.sin(3*t+1)+.015*math.sin(5*t);V.append((math.sin(t)*q*size*w,DY+.80+(h-.80)*size**.6+.012*math.sin(2*t+.7)*q,z0+math.cos(t)*q*size*w))
    for i in range(len(P)-1):
        for j in range(m): a=i*m+j;b=i*m+(j+1)%m;F+=[(a,a+m,b+m),(a,b+m,b)]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F);N=N if (N[:,1]).mean()>0 else -N;t=np.repeat(np.linspace(0,1,len(P)),m);C=np.repeat((1.04-.22*t**2)[:,None],3,1);nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F if (nn*N[F[:,0]]).sum()>0 else F[:,::-1];o=[(V,N,C.astype(np.float32),F,'hair','hair')]
    # under the cap: the pale frill, in ribs
    e=P[-1];K=[];n=52;R=[(e[0]*1.0,e[1]),(e[0]*.72,e[1]+.045),(.30/size,e[1]+.075)]
    for i,(q,h) in enumerate(R):
        for j in range(n): t=2*math.pi*j/n;K.append((math.sin(t)*q*size,DY+.80+(h-.80)*size**.6-(.020 if j%2 else 0)*(i<2),z0+math.cos(t)*q*size))
    G=[]
    for i in range(2):
        for j in range(n): a=i*n+j;b=i*n+(j+1)%n;G+=[(a,a+n,b+n),(a,b+n,b)]
    K=np.array(K,np.float32);G=np.array(G,np.int32);N=smooth(K,G);N=N if N[:,1].mean()<0 else -N;nn=np.cross(K[G[:,1]]-K[G[:,0]],K[G[:,2]]-K[G[:,0]]);G=G if (nn*N[G[:,0]]).sum()>0 else G[:,::-1];C=np.tile(np.array([.98,.74])[np.arange(n)%2],3)*np.repeat([1,.86,.60],n);o.append((K,N,np.repeat(C[:,None],3,1).astype(np.float32),G,'acc2','hair'))
    # the spots
    for i in range(spots):
        f=.12+.72*((i+.5)/spots);a=i*2.399+u0(r);k=f*(len(P)-1);q0=P[int(k)]+(P[min(len(P)-1,int(k)+1)]-P[int(k)])*(k%1);rad=(.030+.028*r.random())*size**.5;c=np.array([math.sin(a)*q0[0]*size,DY+.80+(q0[1]-.80)*size**.6,z0+math.cos(a)*q0[0]*size]);d=np.linalg.norm(V-c,axis=1);nn=N_at(V,o[0][1],c);t1=np.cross(nn,[0,1,.1]);t1/=np.linalg.norm(t1);t2=np.cross(nn,t1);ring=[c+nn*.012]+[c+(t1*math.cos(b)+t2*math.sin(b))*rad*(1+.12*math.sin(3*b+i))+nn*.004 for b in np.linspace(0,2*math.pi,11)[:-1]]+[c+(t1*math.cos(b)+t2*math.sin(b))*rad*1.06-nn*.012 for b in np.linspace(0,2*math.pi,11)[:-1]];W=np.array(ring,np.float32);T=[(0,1+j,1+(j+1)%10) for j in range(10)]+[x for j in range(10) for x in ((1+j,11+j,11+(j+1)%10),(1+j,11+(j+1)%10,1+(j+1)%10))];T=np.array(T,np.int32);nx=smooth(W,T);T,nx=(T,nx) if nx[0]@nn>0 else (T[:,::-1],-nx);o.append((W,nx,np.full((len(W),3),1.0,np.float32),T,'acc','hair'))
    return o
u0=lambda r:float(r.uniform(-.3,.3))
def N_at(V,N,c): i=np.argsort(((V-c)**2).sum(1))[:3];n=N[i].mean(0);return n/np.linalg.norm(n)
def ruff(S,n=30,L=.22,w=.060,y=-.10,r=.20,role='acc2',rows=2,seed=2,z=-.09,tilt=.55):
    # fluff round the neck
    g=np.random.default_rng(seed);o=[]
    for q in range(rows):
        for i in range(n):
            a=2*math.pi*(i+.5*q)/n+g.uniform(-.06,.06);d=np.array([math.sin(a),0,math.cos(a)]);b=np.array([0,y+.055*q,z])+d*(r-.05*q);l=L*g.uniform(.85,1.15)*(1-.18*q);o.append(leaf([b,b+d*l*.55+np.array([0,-.02*l/.2,0]),b+d*l*.85+np.array([0,-l*tilt,0])],w,role,.026,tone=1+g.uniform(-.10,.06),flat=(0,1,0),n=5,joint='spine',point=.75,root=.55))
    return o
def tusks(S,L=1.,x=.062):
    mw,my,mz,lp=S.mouth;p=surf(S,x,my-.015);return two([tube([p+np.array([0,-.030,-.045]),p+np.array([.012,.012,.012]),p+np.array([.024,.085*L,.012])],[.024,.021,.004],'fix',9,7,joint='jaw',c0=.92,c1=1.)])

# ---------- stone ----------
def basis(n,t=None):
    n=np.array(n,float);n/=np.linalg.norm(n);t=np.array(t if t is not None else ((0,1,0) if abs(n[1])<.8 else (0,0,1)),float);t=t-(t@n)*n;t/=np.linalg.norm(t);return np.stack([np.cross(t,n),t,n])      # rows: across, along, out
def slabs(S,L,role='skin',k=.012,h=.0115,joint='head',vary=.12,seed=4,sym=True,r=.016):
    # stones laid on the skin: (place, half sizes across/along/out, direction out, direction along, tilt)
    g=np.random.default_rng(seed);o=[]
    for (c,hf,n,t) in L:
        B=Soft();R=basis(n,t);q=[0.,0.]+[0.];c=np.array(c,float)
        B.add(2,[*c,*hf,*R.ravel(),r],0);J=[(R.T@np.array([hf[0]*sx,hf[1]*sy,hf[2]*.8])) for sx,sy in ((1,1),(-1,.9),(1,-1),(-.9,-1))]
        for q in J[:g.integers(1,4)]: e=g.uniform(.45,.9);B.add(2,[*(c+q*1.12),hf[0]*.5*e,hf[1]*.5*e,hf[2]*.9,*(basis(np.array(n,float)+g.uniform(-.5,.5,3),t)).ravel(),.004],.008,1)
        m=max(hf)*1.75;p=blob(B,c-m,c+m,h,role,joint,ao=.0,under=.22);p=tint(p,lambda V,N:np.full(len(V),1+g.uniform(-vary,vary*.6)));o.append(p)
        if sym and abs(c[0])>.02: o.append(mir(p))
    return o
def outn(S,p): _,N=S.at(np.array([p],np.float32));return N[0]/np.linalg.norm(N[0])
def stones(S,style='slabs',seed=4):
    ex,ey,ez,er=S.eye;g=np.random.default_rng(seed);L=[];by=S.browy
    p=surf(S,.125,by+.030);L.append((p+np.array([0,0,-.004]),(.100,.038,.040),(.25,.30,1),(-.10,1,0)))      # over the eyes
    p=side(S,.375,.115);L.append((p,(.060,.062,.030),(1,.15,.55),(0,1,.1)));p=side(S,.185,.085);L.append((p,(.070,.052,.034),(.9,-.2,.45),(.1,1,0)));p=side(S,.545,-.020);L.append((p,(.055,.085,.030),(1,.1,.1),(0,1,0)))
    p=surf(S,0,.080);L.append((p+np.array([0,0,-.012]),(.070,.044,.030),(0,-.12,1),(0,1,0)))
    if style in('slabs','crystal'):
        for i,(x,z,a,b) in enumerate(((.0,.13,.085,.075),(.135,.10,.075,.070),(.235,-.01,.070,.085),(.085,-.06,.095,.085),(.0,-.20,.090,.080),(.170,-.18,.085,.090),(.265,-.17,.065,.075),(.10,-.33,.085,.070))): c=crown(S,x,z,-.004);L.append((c,(a,b,.034),outn(S,c)+g.uniform(-.14,.14,3),(g.uniform(-.3,.3),0,1)))
        for y,z in ((.60,-.38),(.44,-.36)):
            c=np.array([.14,y,z]);L.append((c,(.085,.080,.030),outn(S,c),(0,1,0)))
    if style=='ridge':
        for i in range(7):
            f=i/6;a=math.radians(50+112*f);c=np.array([0,.60,-.055])+np.array([0,math.sin(a)*.39,math.cos(a)*.39]);n=np.array([0,math.sin(a),math.cos(a)]);L.append((c+n*.03,(.034+.012*math.sin(3*f),.052,.090+.030*math.sin(math.pi*f)),n+np.array([0,.1,-.25]),(0,math.cos(a),-math.sin(a))))
    o=slabs(S,L,seed=seed)
    if style=='crystal': o+=crystals(S,[(.10,.02,.24,.05),(.17,-.07,.32,.055),(.06,-.12,.20,.045),(.22,.03,.16,.035),(.13,-.17,.22,.045)])
    if style=='moss': o+=moss(S)
    return o
def crystal(b,d,L,r,role='acc',joint='head',m=6,tw=.3):
    # a cut stone: flat sides and a pointed end
    R=basis(d);b=np.array(b,float);ring=lambda q,h,a0=0:[b+R.T@np.array([math.cos(a0+2*math.pi*i/m)*q,math.sin(a0+2*math.pi*i/m)*q,h]) for i in range(m)];A,B=ring(r*.85,0,tw),ring(r,L*.72,tw);T=b+R.T@np.array([r*.15,0,L]);V=[];F=[];C=[]
    for i in range(m):
        j=(i+1)%m;q=[A[i],A[j],B[j],B[i]];k=len(V);V+=q;F+=[(k,k+1,k+2),(k,k+2,k+3)];C+=[.62,.62,1.,1.];k=len(V);V+=[B[i],B[j],T];F.append((k,k+1,k+2));C+=[1.05,1.05,1.30]
    V=np.array(V,np.float32);F=np.array(F,np.int32);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];c=V.mean(0)
    if ((V[F].mean(1)-c)*n).sum()<0: F=F[:,::-1];n=-n
    N=np.zeros_like(V)
    for t,q in zip(F,n): N[t]=q
    return (V,N,np.repeat(np.array(C,np.float32)[:,None],3,1),F,role,joint)
def crystals(S,L,role='acc'):
    o=[]
    for x,z,l,r in L: c=crown(S,x,z,-.03);n=outn(S,c);o.append(crystal(c,n+np.array([.25 if x>.05 else 0,.5,-.25]),l,r,role))
    return o
def moss(S,seed=6,role='acc2'):
    H=Hair(S,seed,5);u=H.u;L=hairline(40,34,4,12,-22)
    for r in range(5):
        for i in range(max(5,16-2*r)):
            a=-180+360*(i+.5*(r%2))/max(5,16-2*r)+u(-6,6);e=L(abs(a))+17*r+u(-4,4)
            if e<88: H.lock([('s',a,e+10,.004),('s',a+u(-4,4),e,.040),('s',a+u(-7,7),e-13,.022)],.058*u(.8,1.2),.030,tone=1+u(-.14,.10),point=.6,root=.6)
    return [(V,N,C,F,role,'hair') for V,N,C,F,_,_ in H.out]
# ---------- wood ----------
def bark(S,seed=7,n=11):
    # ridges of bark that run up the sides of the face, and a leaf on the nose
    H=Hair(S,seed,9);u=H.u
    for sd in (1,-1):
        for i in range(n):
            a=(42+13.5*i+u(-3,3));e0=-34+u(-6,6)+(10 if a<70 else 0);e1=(26 if a<75 else 48)+u(-8,10);H.lock([('s',sd*(a+u(-3,3)),e1,.002),('s',sd*(a+u(-4,4)),e1*.6+e0*.4,.016),('s',sd*(a+u(-4,4)),e1*.3+e0*.7,.017),('s',sd*(a+u(-3,3)),e0,.002)],.026*u(.7,1.25),.021,tone=.84+u(-.08,.08),point=.7,root=.4,streak=.14)
    o=[(V,N,C,F,'skin','head') for V,N,C,F,_,_ in H.out];ty,tz,nw=S.nose;p=surf(S,.010,ty+.028);o.append(leaf([p+np.array([0,0,-.010]),p+np.array([.030,.050,.030]),p+np.array([.075,.075,.020])],.030,'hair',.008,flat=(-.2,.3,1),n=6));return o
def leaves(S,style='leafy',L=1.,seed=8):
    H=Hair(S,seed,6);u=H.u;hl=hairline(36,30,2,8,-30);o=[]
    if style in('leafy','blossom','pine'):
        for r in range(7):
            k=max(5,22-3*r)
            for i in range(k):
                a=-180+360*(i+.5*(r%2))/k+u(-5,5);e=hl(abs(a))+4+13.5*r+u(-4,4)
                if e>89: continue
                if style=='pine': H.lock([('s',a,e,.0),('s',a+u(-3,3),min(89,e+4),.10*L),('s',a+u(-6,6),min(89.5,e+9),.21*L*u(.8,1.2))],.017,.013,tone=1+u(-.16,.12),point=.9,root=.9,n=5);continue
                w=.066*u(.85,1.2);H.lock([('s',a,e+9,.012),('s',a+u(-4,4),e+1,.062+.012*r),('s',a+u(-8,8),e-11,.088+.010*r),('s',a+u(-10,10),e-21,.070)],w,.012,tone=1+u(-.20,.14)+.03*r,point=.9,root=.25,n=7,streak=.16)
        o=[(V,N,C,F,'hair','hair') for V,N,C,F,_,_ in H.out]
        if style=='blossom':
            for i in range(17):
                a=u(-170,170);e=hl(abs(a))+u(8,60);c=H.on(a,min(88,e),.105)[0];d=(c-C0)/np.linalg.norm(c-C0);R=basis(d)
                for j in range(5): b=2*math.pi*j/5;q=R.T@np.array([math.cos(b),math.sin(b),.25]);o.append(leaf([c,c+q*.030,c+q*.056],.024,'acc2',.006,tone=1+.06*(j%2),flat=tuple(d),n=4,joint='hair',point=.35,root=.5))
                o.append(leaf([c+d*.0,c+d*.012,c+d*.020],.012,'acc',.010,flat=(0,1,.1),n=4,joint='hair',point=.2))
    elif style=='willow':
        for lay in range(2):
            for i in range(30):
                a=-172+344*i/29+u(-4,4);b=abs(a);e=58 if b<50 else 50;top=[('s',a*.8,e+14-12*lay,.02),('s',a,e-16,.075),('s',a*1.02,(26 if b<48 else 6),.095)];p=H.on(a*1.02,26 if b<48 else 6,.095)[0];l=(.05 if b<48 else .50+.12*math.cos(b*RAD))*L*u(.8,1.15);pts=[H.pt(q) for q in top]+[p+np.array([p[0]*.10,-l*.5,p[2]*.08]),p+np.array([p[0]*.06,-l,p[2]*.02])];c=cr(np.array(pts,np.float32),13);o.append(tube(pts,[.010,.009,.007,.004],'horn',10,4,joint='hair'))
                for m in range(3,13):
                    t=c[min(12,m)]-c[m-1];t/=max(np.linalg.norm(t),1e-6);s=np.cross(t,(c[m-1]-C0)/np.linalg.norm(c[m-1]-C0));f=.055*u(.8,1.2);sd=1 if m%2 else -1;o.append(leaf([c[m-1],c[m-1]+(s*sd*.6+t*.7)*f,c[m-1]+(s*sd*.8+t*1.6)*f],.018,'hair',.005,tone=1+u(-.18,.12),flat=tuple(c[m-1]-C0),n=4,joint='hair',point=.85))
    elif style in('branch','bare'):
        for (x,z,l,lean) in ((.12,.05,1.,.45),(.20,-.12,.85,.75),(.05,-.20,.9,.15)):
            r=crown(S,x,z,-.03);q=lambda *a:r+np.array(a)*l*L;P=[r,q(.05*lean*2,.16,-.02),q(.16*lean*2,.30,-.06),q(.20*lean*2,.46,-.03)];T=[tube(P,[.036,.028,.018,.005],'horn',12,7,.05,5,joint='hair')]
            for a,b,c in (((.05,.15,-.02),(.02,.25,.06),(.04,.34,.10)),((.13*lean*2,.26,-.05),(.24*lean*2,.33,-.10),(.32*lean*2,.42,-.10))): T.append(tube([q(*a),q(*b),q(*c)],[.018,.012,.004],'horn',7,5,joint='hair'))
            if style=='branch':
                for e in (P[-1],q(.04,.34,.10),q(.32*lean*2,.42,-.10),q(.16*lean*2,.30,-.06)):
                    for j in range(6): d=np.array([u(-1,1),u(-.2,1),u(-1,1)]);d/=np.linalg.norm(d);T.append(leaf([e,e+d*.05,e+d*.11],.034,'hair',.008,tone=1+u(-.18,.14),flat=(u(-1,1),1,u(-1,1)),n=5,joint='hair',point=.85,root=.3))
            o+=two(T)
        if style=='branch': o+=moss(S,role='hair')
    return o
# ---------- feathers, fur ----------
def plumage(S,seed=9,role='skin',rows=5,neck=True):
    # small feathers over the scalp and down the neck
    H=Hair(S,seed,5);u=H.u;hl=hairline(38,32,-2,2,-34)
    for r in range(rows):
        k=20-2*r
        for i in range(k):
            a=-180+360*(i+.5*(r%2))/k+u(-3,3);e=hl(abs(a))+15*r;H.lock([('s',a,min(89,e+16),.004),('s',a+u(-2,2),e+4,.020),('s',a+u(-3,3),e-9,.017),('s',a,e-18,.010)],.060,.010,tone=1+u(-.12,.10),point=.5,root=.5)
    return [(V,N,C,F,role,'head') for V,N,C,F,_,_ in H.out]
def cheekfur(S,L=1.,role='acc',seed=10):
    H=Hair(S,seed,6);u=H.u;o=[]
    for i,(y,z,a) in enumerate(((.44,-.02,.25),(.37,.00,.02),(.30,.02,-.22),(.23,.03,-.45),(.16,.04,-.70),(.40,-.09,.15),(.31,-.08,-.12),(.22,-.07,-.50))):
        r=side(S,y,z,-.012);l=.17*L*u(.9,1.15);d=np.array([math.cos(a)*.85,math.sin(a),-.42]);d/=np.linalg.norm(d);o.append(leaf([r,r+d*l*.5+np.array([.012,.0,0]),r+d*l+np.array([-.010,-.02,-.02])],.056,role if i<5 else 'skin',.024,tone=1+u(-.08,.06),flat=(.25,.1,1),n=6,joint='head',point=.75,root=.55))
    return two(o)
def spikes(S,L=1.,role='horn',n=6):
    o=[]
    for i in range(n): f=i/(n-1);a=math.radians(80+92*f);b=np.array([0,.60*1,-.055]);d=np.array([0,math.sin(a),math.cos(a)]);t=np.full(1,.6);p=b+d*.6
    # along the middle of the skull, from the crown to the nape
    for i in range(n):
        f=i/(n-1);a=math.radians(82+96*f);d=np.array([0,math.sin(a),math.cos(a)]);p=np.array([0,.60,-.055])+d*.62;w=p[None].astype(np.float32)
        for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]+.02,-.05,.05)*.8
        l=(.13-.055*f)*L;o.append(tube([w[0],w[0]+d*l*.6+np.array([0,-.0,-.03*L]),w[0]+d*l+np.array([0,-.01,-.085*L])],[.034*(1-.4*f),.022*(1-.4*f),.004],role,7,6,flat=1.))
    return o
def topfin(S,L=1.,role='acc'):
    # a low fin along the middle, from the crown down the back
    n=16;V=[];F=[];C=[]
    for s in (0,1):
        for i in range(n):
            f=i/(n-1);a=math.radians(74+108*f);d=np.array([0,math.sin(a),math.cos(a)]);w=(np.array([0,.60,-.055])+d*.62)[None].astype(np.float32)
            for _ in range(40): D,_n=S.at(w,False);w[0]-=d.astype(np.float32)*np.clip(D[0]+.02,-.05,.05)*.8
            h=(.115*math.sin(math.pi*min(1,f*1.05))**.6*(1+.10*math.sin(i*2.4))+.004)*L;V+=[w[0]+np.array([.020*(1 if s==0 else -1),0,0]),w[0]+d*h*.6+np.array([.008*(1 if s==0 else -1),0,-.02*L]),w[0]+d*h+np.array([0,0,-.035*L])];C+=[.72,.90,1.08]
        for i in range(n-1):
            for k in range(2): a_=s*n*3+i*3+k;b_=a_+3;F+=[(a_,b_,b_+1),(a_,b_+1,a_+1)] if s==0 else [(a_,b_+1,b_),(a_,a_+1,b_+1)]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F);nn=V[:,0].copy();F=F if (N[:n*3:3,0]).mean()>0 else F[:,::-1];N=smooth(V,F);return [(V,N,np.repeat(np.array(C,np.float32)[:,None],3,1),F,role,'head')]
# ---------- clockwork ----------
def disc(c,n,r,h,m=20,role='horn',teeth=0,joint='head',c0=1.,bev=.25):
    # a flat round (or toothed) plate standing on the point c
    R=basis(n);c=np.array(c,float);V=[];F=[];C=[];k=m if not teeth else teeth*4;rad=lambda i:r*(1.0 if not teeth else (1.0 if i%4 in(0,1) else .80));an=np.linspace(0,2*np.pi,k,endpoint=False);ring=lambda q,z:[c+R.T@np.array([math.cos(a)*rad(i)*q,math.sin(a)*rad(i)*q,z]) for i,a in enumerate(an)];L=[(1.,-h*.3,.62),(1.,h*(1-bev),.92),(1-bev*.5,h,1.08)]
    def add(P,cl): b=len(V);V.extend(P);C.extend([cl]*len(P));return b
    for (q0,z0,c0_),(q1,z1,c1_) in zip(L[:-1],L[1:]):
        a=add(ring(q0,z0),c0_);b=add(ring(q1,z1),c1_);F+=[x for i in range(k) for x in ((a+i,a+(i+1)%k,b+(i+1)%k),(a+i,b+(i+1)%k,b+i))]
    a=add(ring(1-bev*.5,h),1.02);b=add([c+R.T@np.array([0,0,h])],1.02);F+=[(a+i,a+(i+1)%k,b) for i in range(k)];V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
    if ((V-c)*N).sum()<0: F=F[:,::-1];N=-N
    return (V,N,np.repeat((np.array(C,np.float32)*c0)[:,None],3,1),F,role,joint)
def ring_(c,n,r,w,role='horn',m=22,k=7,joint='head',c0=1.):
    R=basis(n);c=np.array(c,float);V=[];F=[]
    for i in range(m):
        a=2*np.pi*i/m
        for j in range(k): b=2*np.pi*j/k;V.append(c+R.T@np.array([math.cos(a)*(r+w*math.cos(b)),math.sin(a)*(r+w*math.cos(b)),w*math.sin(b)]))
    for i in range(m):
        for j in range(k): a,b,d,e=i*k+j,((i+1)%m)*k+j,((i+1)%m)*k+(j+1)%k,i*k+(j+1)%k;F+=[(a,b,d),(a,d,e)]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F);q=np.array([c+R.T@np.array([math.cos(2*np.pi*(i//k)/m)*r,math.sin(2*np.pi*(i//k)/m)*r,0]) for i in range(len(V))])
    if ((V-q)*N).sum()<0: F=F[:,::-1];N=-N
    return (V,N,np.full((len(V),3),c0,np.float32),F,role,joint)
def cogs(S,style='disc'):
    r=side(S,.455,-.050,-.006);o=[disc(r,(1,0,0),.078,.040,teeth=9 if style!='disc' else 0),disc(r+np.array([.036,0,0]),(1,0,0),.044,.016,role='acc2'),disc(r+np.array([.050,0,0]),(1,0,0),.017,.012,m=10)];o=two(o)
    for i in range(4): o.append(ring_((0,-.02-.075*i,-.085-.008*i),(0,1,.08),.128+.006*i,.026,'horn' if i%2==0 else 'acc2',m=24))
    return o
def windkey(S,where='head',L=1.):
    c=crown(S,0,-.10,-.02);o=[tube([c,c+np.array([0,.10,-.03])*L],[.022,.022],'horn',4,8,tip=False)];b=c+np.array([0,.155,-.045])*L
    for sd in (1,-1): o.append(ring_(b+np.array([sd*.060,.018,0])*L,(0,0,1),.046*L,.017*L,'horn',m=16))
    return o
def rims(S,w=.020,role='horn'):
    ex,ey,ez,er=S.eye;al=S.al;n=26;t=np.linspace(0,1,n);az=al[4]+(al[5]-al[4])*np.concatenate([t,t[::-1][1:-1]]);u,l=up_lo(al,az);el=np.concatenate([u[:n]+.13,l[n:]-.13]);c=np.array([ex,ey,ez]);az2=np.clip(az*1.10,al[4]-.10,al[5]+.10);P=onball(c,er+.010,az2,el);return two([hoop(P,w,role)])
def hoop(P,w,role,joint='head',k=6):
    P=np.array(P,np.float32);m=len(P);T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1)[:,None];c=P.mean(0);O=P-c;O-=T*(O*T).sum(1)[:,None];O/=np.linalg.norm(O,axis=1)[:,None];B=np.cross(T,O);V=[];F=[]
    for i in range(m):
        for j in range(k): b=2*np.pi*j/k;V.append(P[i]+(O[i]*math.cos(b)+B[i]*math.sin(b))*w)
    for i in range(m):
        for j in range(k): a,b,d,e=i*k+j,((i+1)%m)*k+j,((i+1)%m)*k+(j+1)%k,i*k+(j+1)%k;F+=[(a,b,d),(a,d,e)]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
    if ((V-np.repeat(P,k,0))*N).sum()<0: F=F[:,::-1];N=-N
    return (V,N,np.ones((len(V),3),np.float32),F,role,joint)
def fangs(S,x=.050,L=1.,up=False):
    mw,my,mz,lp=S.mouth;p=surf(S,x,my+(.0 if not up else -.01));s=1 if up else -1;return two([tube([p+np.array([0,-s*.012,-.020]),p+np.array([0,s*.020*L,.004]),p+np.array([.002,s*.050*L,-.004])],[.013,.011,.002],'fix',6,6,joint='jaw' if up else 'head',c0=.96,c1=1.)])
