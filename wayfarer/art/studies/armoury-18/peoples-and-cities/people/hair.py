# hair.py: hair and beards, laid on in locks. A lock is a flat, pointed tube that follows a line; a dark cap lies under them all.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from face import *
C0=np.array([0,.60,-.055],np.float32);RAD=math.pi/180
def cr(P,n):
    # a smooth line through the points
    P=np.asarray(P,np.float32);P=np.concatenate([2*P[:1]-P[1:2],P,2*P[-1:]-P[-2:-1]]);m=len(P)-3;T=np.linspace(0,m-1e-5,n);i=T.astype(int);t=(T-i)[:,None];a,b,c,d=P[i],P[i+1],P[i+2],P[i+3];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
class Hair:
    SEG=1.;SIX=True;CAP=True      # fewer corners for phones; no dark cap where the roots are painted on the skin
    def __init__(s,S,seed=1,n=8): s.S=S;s.r=np.random.default_rng(seed);s.n=max(4,round(n*Hair.SEG));s.out=[];s.u=lambda a,b:float(s.r.uniform(a,b))
    def on(s,az,el,off):
        # a point of the scalp, seen from the middle of the head at so many degrees round (0 the face, 90 the left ear, 180 the back) and up
        az=np.atleast_1d(np.asarray(az,np.float32))*RAD;el=np.atleast_1d(np.asarray(el,np.float32))*RAD;off=np.broadcast_to(np.asarray(off,np.float32),az.shape);d=np.stack([np.cos(el)*np.sin(az),np.sin(el),np.cos(el)*np.cos(az)],-1).astype(np.float32);t=np.full(len(az),.62,np.float32)
        for _ in range(26): D,_n=s.S.at(C0+d*t[:,None],False);t-=np.clip(D-off,-.05,.06)*.9
        return C0+d*t[:,None]
    def pt(s,q): return s.on(q[1],q[2],q[3])[0] if q[0]=='s' else np.array(q[1:4],np.float32)
    def comb(s,az,el,K,offs,at=(0,.30,.65,1.),side=0.,lift=0.):
        # a lock combed over the scalp from (round, up) to the place K, off the skin by so much at each stage; side: how far it swings out on the way
        a,b=az*RAD,el*RAD;p=np.array([math.cos(b)*math.sin(a),math.sin(b),math.cos(b)*math.cos(a)]);q=np.array(K,float)-C0;q/=np.linalg.norm(q);w=math.acos(max(-1,min(1,float(p@q))));n=np.cross(p,q);n/=max(np.linalg.norm(n),1e-6);out=[]
        for t,o in zip(at,offs):
            d=(math.sin((1-t)*w)*p+math.sin(t*w)*q)/max(math.sin(w),1e-6)+n*side*math.sin(math.pi*min(1,t*1.1));d[1]+=lift*math.sin(math.pi*t);d/=np.linalg.norm(d);e=math.asin(d[1])/RAD;z=math.atan2(d[0],d[2])/RAD;out.append(('s',z,e,o))
        return out
    def lock(s,Q,w,h=None,tone=1.,n=None,point=1.,root=.35,curl=0.,cphase=0.,joint='hair',flat=None,streak=.10):
        # Q: points of the line, ('s', round, up, how far off the scalp) or ('f', x, y, z); w: half its width; h: half its thickness
        n=n or s.n;P=cr([s.pt(q) for q in Q],n);t=np.linspace(0,1,n);T=np.gradient(P,axis=0);T/=np.maximum(np.linalg.norm(T,axis=1),1e-6)[:,None];O=P-C0;O[:,1]=np.where(P[:,1]<.35,0,O[:,1]);
        if flat is not None: O=np.tile(np.array(flat,np.float32),(n,1))
        O-=T*(O*T).sum(1)[:,None];O/=np.maximum(np.linalg.norm(O,axis=1),1e-6)[:,None];B=np.cross(T,O)
        W=w*np.minimum(1,root+(1-root)*np.clip(t/.22,0,1))*(1-point*np.clip((t-.42)/.58,0,1)**1.6);H=(h or w*.42)*np.minimum(1,.5+2.5*t)*(1-.92*point*np.clip((t-.5)/.5,0,1)**1.5)
        if curl: a=curl*np.sin(cphase+t*7.)*t;P=P+B*a[:,None]+O*(curl*.5*np.cos(cphase+t*7.)*t)[:,None]
        sec=[(-1,0),(-.55,.80),(0,1.),(.55,.80),(1,0),(0,-.55)] if Hair.SIX else [(-1,0),(0,1.),(1,0),(0,-.5)];k=len(sec);V=np.concatenate([P+B*(W*a)[:,None]+O*(H*b)[:,None] for a,b in sec]).reshape(k,n,3).transpose(1,0,2).reshape(-1,3);F=[]
        for i in range(n-1):
            for j in range(k): a=i*k+j;b=i*k+(j+1)%k;F+=[(a,b,b+k),(a,b+k,a+k)]
        F+=[(0,j+1,j) for j in range(1,k-1)];e=(n-1)*k;F+=[(e,e+j,e+j+1) for j in range(1,k-1)];F=np.array(F,np.int32);V=V.astype(np.float32);N=smooth(V,F)
        if ((V-np.repeat(P,k,0))*N).sum()<0: F=F[:,::-1];N=-N
        jt=np.array([1-streak,1+streak*.6,1-streak*.7,1+streak*.9,1-streak,.62]) if Hair.SIX else np.array([1-streak,1+streak*.4,1-streak*.6,.62]);c=np.repeat((.80+.26*np.sin(np.pi*np.clip(t*1.05,0,1))**.8-.06*(1-t))[:,None],k,1)*jt*tone
        s.out.append((V,N,np.repeat(c.reshape(-1,1),3,1).astype(np.float32),F,'hair',joint));return s
    def both(s,Q,*a,**k):
        s.lock(Q,*a,**k);return s.lock([(q[0],-q[1],*q[2:]) for q in Q],*a,**{**k,'cphase':-k.get('cphase',0)+3.1})
    def cap(s,line,off=.012,tone=.62,soft=.02,step=5,top=90,joint='hair'):
        # the dark cap: down to line(round) degrees, all the way about
        if not Hair.CAP: return s
        A=np.arange(0,361,step*1.);E=np.linspace(0,1,13);rows=[]
        for e in E: lo=np.array([line(a if a<=180 else 360-a) for a in A]);el=top+(lo-top)*e;rows.append(s.on(A,el,off*(1 if e<.9 else .55 if e<.97 else -.002)))
        V,F=strip(rows);F=face_out(V,F,C0);N=smooth(V,F);N=N*0+ (V-C0)/np.linalg.norm(V-C0,axis=1)[:,None];s.out.append((V,N.astype(np.float32),np.full((len(V),3),tone,np.float32),F,'hair',joint));return s
def hairline(front=36,temple=26,side=-12,ear=4,nape=-36,peak=0):
    X=[0,18,40,62,74,86,100,118,150,180];Y=[front-peak,front,temple+3,temple-4,side+8,side,ear,nape*.55,nape,nape];return lambda a: float(np.interp(a,X,Y))
# ---------- the styles ----------
def crop(S,seed=1,n=10,vol=1.,side=.30,loose=3,back=1.):
    # short back and sides; the top combed up from the brow and over to one side
    H=Hair(S,seed,n);L=hairline(31,27,-8,6,-33);H.cap(L,.016,.84);u=H.u
    for r,(e,w,o) in enumerate(((34,.050,.024),(17,.048,.020),(1,.046,.018),(-16,.040,.013))):      # the back and the sides, close to the head
        for i in range(17):
            a=84+192*(i+.5*(r%2))/16+u(-4,4);b=min(a,360-a);s1=1 if a<180 else -1
            if r==3 and b<106: continue
            H.lock([('s',a-8*s1,e+18,.010),('s',a-2*s1,e+8,.022+o),('s',a+5*s1,e-4,.018+o),('s',a+12*s1+u(-5,5),e-17+u(-2,2),.008)],w*u(.85,1.1),.016,tone=.94+u(-.07,.07)-.03*r,point=.8,root=.6)
    for sd in (1,-1):      # from the temples, back over the ears
        for i in range(6):
            e0=(27,19,10,1,-6,-12)[i];a0=(56,62,67,70,72,73)[i];d=u(-3,3);H.lock([('s',sd*a0,e0,.003),('s',sd*(a0+9),e0+4+d,.028),('s',sd*(a0+24),e0+2+d,.034),('s',sd*(a0+44+u(-4,6)),e0-7+d,.014)],.034*u(.85,1.1),.014,tone=.97+u(-.06,.06),point=.8,root=.62)
    for sd in (1,-1):      # over the ears, between the sides and the top
        for r in range(2):
            for i in range(6):
                a0=62+11*i+u(-2,2);e0=30+16*r-1.2*i+u(-2,2);H.lock(H.comb(sd*a0,e0,(-.04*sd,.70+.06*r,-.45),(.012,(.058+.012*r)*vol,(.056+.012*r)*vol,.018),at=(0,.25,.60,1.),side=u(-.05,.05)),.050*u(.88,1.1),.021,tone=.97+u(-.07,.07)+.01*r,point=.8,root=.6)
    for r,(de,k,wd,o,K) in enumerate(((40,8,.060,.96,(-.10*back,.66,-.44)),(20,11,.060,1.08,(-.12*back,.78,-.40)),(0,14,.054,1.,(-.14*back,.88,-.34)))):      # the top: rows from the brow back, the front one last
        for i in range(k):
            a=-62+124*(i+.5*(r%2))/(k-1)+u(-3,3);f=math.cos(a*RAD*1.15);e=L(abs(a))+de;v=u(.92,1.10)
            H.lock(H.comb(a,e,K,(.003+.022*(r<2),(.050+.052*f)*vol*o*v,(.058+.034*f)*vol*o*v,.018),side=side*(.65+.35*f)*u(.85,1.15),at=(0,.22,.60,1.)),wd*u(.85,1.12),.025,tone=1.0+u(-.08,.08)+.015*r,point=.78,root=.62)
    for i in range(loose):      # a few strands that would not stay
        a=(17,4,-9)[i%3];H.lock([('s',a+10,L(abs(a))+12,.040),('s',a+3,L(abs(a))+10,.094),('s',a-7,L(abs(a))-3,.070),('s',a-17-3*i,L(abs(a))-15-5*(i==1),.018)],(.024,.030,.018)[i%3],.012,tone=1.07,point=.85,root=.45)
    return H.out
def bun(S,seed=2,n=9,loose=1.):
    # drawn back from the face into a knot, with a few strands that have come away
    H=Hair(S,seed,n);L=hairline(32,27,-2,8,-32,peak=-1);H.cap(L,.022,.90);u=H.u;K=(0,.80,-.40)
    for i in range(33):
        a=-177+354*i/32;f=abs(a);e0=L(f);o=.030+.016*(f<50)
        H.lock(H.comb(a,e0,K,(.003,o,o+.004,.030),at=(0,.22,.62,1.),side=u(-.03,.03)),.041 if f<120 else .034,.0145,tone=1+u(-.07,.07),point=.35,root=.62)
    for i in range(9):      # a second lay on the top
        a=-58+116*i/8;H.lock(H.comb(a,L(abs(a))+17,K,(.030,.050,.050,.034),side=u(-.04,.04)),.046,.016,tone=1.03+u(-.06,.06),point=.35,root=.5)
    for i in range(10):      # the knot: locks wound round it
        a=i*36*RAD;R=.098;c=np.array([0,.80,-.425]);q=[c+np.array([math.cos(a+t)*R*(1.10-.25*k),math.sin(a+t)*R*(1.02-.2*k),-.026-.056*math.sin(k*1.9)]) for k,t in enumerate((0,.7,1.4,2.1))]
        H.lock([('f',*p) for p in q],.044,.030,tone=1+u(-.10,.10),point=.5,flat=(0,.15,-1))
    H.lock([('f',-.08,.785,-.46),('f',0,.855,-.515),('f',.08,.80,-.49),('f',.03,.725,-.49)],.038,.026,tone=1.08,flat=(0,0,-1),point=.4)
    if loose:
        H.both([('s',30,31,.012),('s',46,20,.040),('s',61,-6,.034),('s',63,-32,.030),('s',56,-50,.040)],.019,.010,tone=1.10,curl=.012,root=.6)
        H.both([('s',50,27,.012),('s',66,10,.034),('s',74,-18,.030),('s',72,-42,.034)],.014,.008,tone=.96,curl=.010,cphase=1.,root=.6)
        H.lock([('s',10,32,.010),('s',4,38,.046),('s',-12,28,.046),('s',-25,13,.024)],.016,.009,tone=1.1,root=.5)
    return H.out
def fringe(S,seed=3,n=8,long=0.):
    # bare on top, with what is left round the back and over the ears
    H=Hair(S,seed,n);u=H.u;lo=lambda a: float(np.interp(a,[0,62,72,84,100,125,150,180],[40,38,6,-8,4,-22,-33,-35]));hi=lambda a: float(np.interp(a,[0,62,72,100,140,180],[40,38,30,30,26,24]));A=np.arange(66,295,6.);rows=[]
    for v in (0,.06,.5,.92,1.): rows.append(H.on(A,[hi(min(a,360-a))+(lo(min(a,360-a))-hi(min(a,360-a)))*v for a in A],-.003 if v in(0,1.) else .011))
    V,F=strip(rows);F=face_out(V,F,C0);H.out.append((V,smooth(V,F),np.full((len(V),3),.82,np.float32),F,'hair','hair'))
    for r,(v,w) in enumerate(((-.04,.046),(.30,.046),(.62,.042))):
        for i in range(19):
            a=70+220*(i+.5*(r%2))/18+u(-3,3);b=min(a,360-a)
            if b<67: continue
            s1=1 if a<180 else -1;e=hi(b)+(lo(b)-hi(b))*v;H.lock([('s',a-4*s1,e+5,.002),('s',a+1*s1,e-6,.026),('s',a+5*s1+u(-4,4),e-19,.030),('s',a+9*s1+u(-6,6),e-34-14*long,.016+.02*long)],w,.017,tone=1+u(-.09,.09),root=.5)
    return H.out
def part(H,L,side=0.,n=11,end=None,wd=.050,vol=1.,tone=1.,curl=0.,tip=.75,low=6):
    # hair that falls from a parting on the top: end(a) says where a lock that leaves at `a` degrees round comes down to, (x, y, z)
    u=H.u
    for r in (1,0):
        for sd in (1,-1):
            for i in range(16):
                a=4+i*11.4+u(-2.5,2.5)+(5.5 if r else 0)
                if a>177: continue
                v=vol*(1.08 if r==0 else .82);front=a<58;b=(60+a*.32) if front else a;sh=side*(1 if sd>0 else -1)
                q=[('s',sd*(a*.25+sh*.9),80-4*r,.022*v)]+[('s',sd*(a*k0+b*(1-k0)*k1+sh*(1-k1)),el,o*v) for k0,k1,el,o in ((.60,.35,66,.042),(.55,.72,50,.053),(.30,.92,33,.058),(.0,1.,low+8,.058))]
                x,y,z=end(b,sd,r);p=H.on(sd*b,low-6,.056*v)[0];q+=[('f',*p),('f',x*.62+p[0]*.38,p[1]*.42+y*.58,z*.62+p[2]*.38),('f',x+u(-.012,.012),y+u(-.025,.025),z+u(-.012,.012))]
                H.lock(q,wd*u(.88,1.12),.021,tone=tone*(1+u(-.08,.08))-.06*r,point=tip,root=.5,curl=curl,cphase=u(0,6))
    return H
def longhair(S,seed=11,n=14,side=12.,length=.46,curl=0.,vol=1.,wd=.050):
    # loose, parted on the top, down over the shoulders
    H=Hair(S,seed,n);L=hairline(33,28,-6,7,-33);H.cap(L,.016,.84)
    def end(a,sd,r): f=a/180;return (sd*(.10+.17*math.sin(min(a,120)*RAD)),-length+.12*(1-f)+.05*r,(.20*math.cos(a*RAD)-.06 if a<90 else -.10-.27*math.sin((a-90)*RAD)))
    part(H,L,side,n,end=end,wd=wd,curl=curl,vol=vol);return H.out
def bob(S,seed=12,n=12,side=14.,length=.04,vol=1.05,fringe_=True):
    # cut at the jaw, the ends turned in, with a fringe
    H=Hair(S,seed,n);L=hairline(33,28,-6,7,-33);H.cap(L,.016,.84);u=H.u
    def end(a,sd,r):      # it clears the jaw it hangs beside, however broad
        p=H.on(sd*max(a,56),-30,.050)[0];q=H.on(sd*max(a,56),-12,.050)[0];return (float(p[0]*.35+q[0]*.65),length+.03*math.cos(a*RAD)+.025*r,float(p[2]*.35+q[2]*.65))
    part(H,L,side,n,end=end,vol=vol,wd=.052,tip=.45)
    if fringe_:
        for i in range(10): a=-46+i*10.2;H.lock([('s',a*.45+side*.6,74,.034),('s',a*.75,58,.060),('s',a*.95,42,.066),('s',a*1.03+u(-2,2),20+5*abs(a)/44+u(-2,2),.036)],.043,.017,tone=1.03+u(-.06,.06),point=.55,root=.6)
    return H.out
def curls(S,seed=13,n=12,vol=1.,size=1.,rows=8):
    # a head of curls, each a fat ring that lies on the others
    H=Hair(S,seed,n);L=hairline(33,29,2,9,-31);H.cap(L,.026*vol,.70);u=H.u
    for lay in range(2):
        for r in range(rows+1):
            el=86-r*(122/rows);k=max(1,int(round((25 if lay==0 else 19)*math.cos(math.radians(min(84,abs(el))))/size)))
            for i in range(k):
                a=360*(i+.5*((r+lay)%2))/k+u(-5,5);b=a%360;b=min(b,360-b);e=el+u(-4,4)
                if e<L(b)+(3 if lay==0 else 9): continue
                c=H.on(a if a<=180 else a-360,min(89,e),(.030 if lay==0 else .072)*vol)[0];d=(c-C0)/np.linalg.norm(c-C0);t=np.cross(d,[.05,1,.02]);t/=np.linalg.norm(t);w=np.cross(d,t);ph=u(0,6.28);R=.026*size*u(.85,1.15);s=1 if u(0,1)>.5 else -1
                Q=[c+(t*math.cos(ph+s*k_*.82)+w*math.sin(ph+s*k_*.82))*R*(1.15-.05*k_)+d*(.006*k_-.010) for k_ in range(8)];H.lock([('f',*p) for p in Q],.0215*size,.0225*size,tone=(1.02 if lay else .90)+u(-.10,.10),point=.45,root=.75,flat=tuple(d),n=n)
    return H.out
def braid(H,P,w=.050,tone=1.,joint='hair'):
    # a plait along the line P: three strands seen from outside, as overlapping leaves
    P=cr(np.array(P,np.float32),40);u=H.u;k=11
    for i in range(k):
        a=int(i*(39-6)/k);b=min(39,a+8);s=1 if i%2 else -1;f=1-.45*i/k;T=P[b]-P[a];T/=np.linalg.norm(T);O=P[a]-np.array([0,P[a][1],-.02]);O[1]=0;O/=max(np.linalg.norm(O),1e-6);B=np.cross(T,O);m=(a+b)//2
        H.lock([('f',*(P[a]+B*s*w*.75*f)),('f',*(P[m]+B*s*w*.35*f+O*w*.45*f)),('f',*(P[b]-B*s*w*.25*f+O*w*.10*f))],w*.72*f,w*.50*f,tone=tone*(1+u(-.07,.07)),point=.35,root=.55,flat=tuple(O),n=6,joint=joint)
    e=P[-1];H.lock([('f',*P[-5]),('f',*(e)),('f',*(e+np.array([0,-.07,0])))],w*.42,w*.34,tone=tone*.95,point=.9,root=.7,n=5,joint=joint);return H
def braided(S,seed=14,n=9,over=1):
    # combed back, and one thick plait brought forward over the shoulder
    H=Hair(S,seed,n);L=hairline(32,27,-4,8,-32);H.cap(L,.020,.86);u=H.u;K=(.05*over,.34,-.42)
    for i in range(31):
        a=-177+354*i/30;f=abs(a);H.lock(H.comb(a,L(f),K,(.003,.034+.016*(f<50),.040,.030),at=(0,.22,.62,1.),side=u(-.03,.03)),.043,.0150,tone=1+u(-.07,.07),point=.35,root=.62)
    for i in range(8): a=-54+108*i/7;H.lock(H.comb(a,L(abs(a))+17,K,(.030,.054,.054,.034),side=u(-.04,.04)),.048,.017,tone=1.03+u(-.06,.06),point=.35,root=.5)
    braid(H,[(.04*over,.36,-.44),(.17*over,.17,-.40),(.31*over,.02,-.22),(.345*over,-.035,.02),(.28*over,-.15,.23),(.22*over,-.33,.32),(.20*over,-.50,.32)],.062)
    H.both([('s',34,31,.012),('s',50,18,.042),('s',62,-8,.036),('s',63,-34,.030)],.020,.010,tone=1.08,curl=.012,root=.6);return H.out
def swept(S,seed=15,n=11,length=.10,vol=1.):
    # a man's long hair, combed back from the brow and hanging behind to the collar
    H=Hair(S,seed,n);L=hairline(31,27,-8,6,-33);H.cap(L,.016,.84);u=H.u
    for r in range(3):
        for i in range(17-3*r):
            m=16-3*r;a=-116+232*i/m+u(-3,3);f=abs(a);e=L(f)+17*r;q=H.comb(a,min(80,e),(.10*math.copysign(1,a)*(f/90),.42,-.45),(.003+.020*(r>0),(.056+.018*math.cos(min(f,90)*RAD))*vol,.058*vol,.046),at=(0,.25,.62,1.),side=.10*math.copysign(1,a)*(f>14))
            x=.18*math.sin(max(-90,min(90,a*.8))*RAD);q+=[('f',x*1.15,.20,-.40+.10*abs(x)/.18),('f',x*1.2+u(-.015,.015),-length+u(-.03,.03),-.37+.14*abs(x)/.18)];H.lock(q,.050*u(.88,1.1),.022,tone=1+u(-.08,.08),point=.7,root=.6)
    for i in range(13): a=112+136*i/12;H.lock([('s',a,10,.02),('s',a,-14,.036),('f',.20*math.sin(a*RAD),.05,.30*math.cos(a*RAD)-.06),('f',.17*math.sin(a*RAD),-length,.28*math.cos(a*RAD)-.07)],.048,.018,tone=.92+u(-.06,.06),point=.7,root=.6)
    return H.out
def topknot(S,seed=16,n=9):
    # the sides shorn, the rest drawn up into a knot
    H=Hair(S,seed,n);H.cap(hairline(31,27,-8,6,-33),.006,.62);u=H.u;K=(0,1.03,-.20)
    for i in range(20):
        a=360*i/20;b=min(a,360-a);e=33 if b<44 else 44 if b<130 else 30;H.lock(H.comb(a if a<=180 else a-360,e,K,(.006,.034,.040,.030),at=(0,.3,.7,1.)),.046,.0155,tone=1+u(-.07,.07),point=.3,root=.6)
    for i in range(9):
        a=i*40*RAD;R=.074;c=np.array([0,1.065,-.215]);Q=[c+np.array([math.cos(a+t)*R*(1.08-.22*k),-.014+.044*math.sin(k*1.7),math.sin(a+t)*R*(1.0-.2*k)]) for k,t in enumerate((0,.7,1.4,2.1))];H.lock([('f',*p) for p in Q],.040,.028,tone=1+u(-.10,.10),point=.5,flat=(0,1,.1))
    return H.out
def buzz(S,seed=17,n=8,tone=.80): H=Hair(S,seed,n);H.cap(hairline(32,28,-8,7,-33),.008,tone);return H.out
def shortbeard(S,seed=18,**k): return beard(S,seed,n=6,long=.055,full=.72,w=.030,taper=.35,step=11,**k)
def moustache(S,seed=19): H=Hair(S,seed,8);tache(H,S,1.25,1.4);return H.out
C1=np.array([0,.275,.015],np.float32)
def beard(S,seed=4,n=7,long=.16,full=1.,tash=1.,w=.034,taper=.72,wild=.012,step=10.5):
    # a dark ground laid round the jaw from ear to ear, and locks over it, row on row, running down to a point below the chin
    H=Hair(S,seed,n);u=H.u;mw,my,mz,lp=S.mouth
    def on(az,el,off):
        az=np.atleast_1d(np.asarray(az,np.float32))*RAD;el=np.atleast_1d(np.asarray(el,np.float32))*RAD;off=np.broadcast_to(np.asarray(off,np.float32),az.shape);d=np.stack([np.cos(el)*np.sin(az),np.sin(el),np.cos(el)*np.cos(az)],-1).astype(np.float32);t=np.full(len(az),.55,np.float32)
        for _ in range(26): D,_n=S.at(C1+d*t[:,None],False);t-=np.clip(D-off,-.05,.06)*.9
        return C1+d*t[:,None]
    lipy=my-.050*max(.8,lp);e0=math.degrees(math.atan2(lipy-C1[1],.33));top=lambda a: float(np.interp(abs(a),[0,9,17,27,50,74,90],[e0,e0+3,e0+13,-7,3,24,46]));bot=lambda a: float(np.interp(abs(a),[0,40,70,90],[-66,-62,-46,-22]))
    A=np.linspace(-90,90,37);rows=[]
    for v in (0,.03,.12,.35,.62,.86,1.): rows.append(on(A,[top(a)+(bot(a)-top(a))*v for a in A],(-.003 if v in(0,1) else .009 if v<.05 else .017*full)))
    V,F=strip(rows);F=face_out(V,F,C1);H.out.append((V,smooth(V,F),np.full((len(V),3),.80,np.float32),F,'hair','beard'))
    for r,v in enumerate((.80,.46,.14,-.03)):
        k=int(180/step)
        for i in range(k+1):
            a=-88+176*(i+.5*(r%2))/k+u(-2,2)
            if abs(a)>89: continue
            f=1-(abs(a)/90)**1.5;L=long*(.30+.70*f)*(1.12-.14*r)*(1+u(-.10,.10))*(.62 if r==3 else 1);q=on(a,top(a)+(bot(a)-top(a))*v,.004)[0];q2=on(a*.985,top(a)+(bot(a)-top(a))*v-13,.026*full)[0];x,y,z=q2;c=1-(1-taper)*0-taper*.55
            P=[('f',*q),('f',*q2),('f',x*(1-.16*taper),y-L*.45,z+.012*f),('f',x*(1-.46*taper)+u(-wild,wild),y-L*.86,z-.004-.02*(1-f)),('f',x*(1-.70*taper)+u(-wild,wild)*1.6,y-L*1.16,z-.030-.02*(1-f))]
            H.lock(P,w*full*(.82+.18*f),.017*full,tone=1+u(-.10,.10)-.05*(r==0),flat=(math.sin(a*RAD),0,math.cos(a*RAD)+.15),root=.55,joint='beard')
    if tash: tache(H,S,tash)
    return H.out
def tache(H,S,size=1.,droop=1.):
    mw,my,mz,lp=S.mouth;ty=S.nose[0]
    for sd in (1,-1):
        for k,(dy,w,l) in enumerate(((.006,.024,1.),(-.006,.020,.86),(.014,.016,.80))):
            P=[front(S,[x],[y])[0] for x,y in ((.006,ty-.052+dy),(.040,ty-.062+dy),(.078*l,my+.018+dy),(.108*l,my-.018-.03*droop+dy))];P=[p+np.array([0,0,o],np.float32) for p,o in zip(P,(.006,.022,.020,.010))];H.lock([('f',sd*p[0],p[1],p[2]) for p in P],w*size,.013*size,tone=1.02+.05*k,flat=(sd*.35,0,1),root=.55,joint='beard')
    return H.out
