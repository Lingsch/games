# suit.py: armour and clothing modelled on the human kit body. Every part hangs on something (hang=...), and each corner
# is packed as a distance off the skin (see wayfarer/js/armfit.js), so that any body can wear it.
from forge import *
RF=json.load(open('/home/claude/night/ref.json'));AT={k:V3(*v) for k,v in RF['at'].items()}
BODY=['pelvis','spine','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR'];BI={n:i for i,n in enumerate(BODY)}
END={'armL':'foreL','foreL':'handL','armR':'foreR','foreR':'handR','legL':'shinL','shinL':'footL','legR':'shinR','shinR':'footR'}
Y0,Y1=RF['y0'],RF['y1'];HC=V3(*RF['c'])
def lk(T,th,v):
    h,r,R=T['h'],T['r'],T['R'];x=(th/TAU*h)%h;y=min(1,max(0,v))*(r-1);a=int(x);b=min(r-2,int(y));u=x-a;w=y-b;a0=a%h;a1=(a+1)%h
    return (R[b*h+a0]*(1-u)+R[b*h+a1]*u)*(1-w)+(R[(b+1)*h+a0]*(1-u)+R[(b+1)*h+a1]*u)*w
Rt=lambda th,y:lk(RF['trunk'],th,(y-Y0)/(Y1-Y0))
Rl=lambda b,th,v:lk(RF['limb'][b],th,v)
Rk=lambda th,v,hat=False:lk(RF['hat' if hat else 'skull'],th,v)
pi=math.pi
# ---- places on the body
def T_(th,y,d=0): r=Rt(th,y)+d;return V3(math.sin(th)*r,y,math.cos(th)*r)
def L_(b,th,v,d=0): A,B=AT[b],AT[END[b]];r=Rl(b,th,v)+d;return V3(A.x+math.sin(th)*r,A.y-v*(A.y-B.y),A.z+math.cos(th)*r)
def K_(th,v,d=0,hat=False): r=Rk(th,v,hat)+d;s=math.sin(v*pi);return HC+V3(math.sin(th)*s*r,-math.cos(v*pi)*r,math.cos(th)*s*r)
def frame(p,n,up=V3(0,1,0)): z=n.normalized();x=up.cross(z);x=x.normalized() if x.length>1e-4 else V3(1,0,0);y=z.cross(x);return Matrix.Translation(p)@Matrix((x,y,z)).transposed().to_4x4()
def onT(th,y,d=0,roll=0): e=.02;p=T_(th,y,d);n=(T_(th+e,y,d)-T_(th-e,y,d)).cross(T_(th,y+.01,d)-T_(th,y-.01,d));n=n if n.dot(V3(math.sin(th),0,math.cos(th)))>0 else -n;return frame(p,n)@RZ(roll)
def onL(b,th,v,d=0,roll=0): p=L_(b,th,v,d);return frame(p,V3(math.sin(th),0,math.cos(th)))@RZ(roll)
def onK(th,v,d=0,hat=False,roll=0): p=K_(th,v,d,hat);return frame(p,(p-HC))@RZ(roll)
def onS(th,y,d=0,roll=0): return frame(S_(th,y,d),V3(math.sin(th),.12,math.cos(th)))@RZ(roll)
SK=lambda y:0
def S_(th,y,d=0): r=SK(y)+d;return V3(math.sin(th)*r*1.10,y,math.cos(th)*r*.92)
# ---- what a part hangs on: co -> (mode, bone, second bone, its share, cloth)
def h_trunk(co): y=co.y;w=1-sstep(.70,.82,y);return (0,'spine','pelvis',w,0) if y>.70 else (0,'pelvis','spine',0,0)
def h_limb(b):
    par={'arm':'spine','for':'arm','leg':'pelvis','shi':'leg'}[b[:3]];par=par+b[-1] if par in('arm','leg') else par;ch=END[b];A,B=AT[b],AT[ch]
    def f(co):
        v=(A.y-co.y)/(A.y-B.y)
        if v<.22 and b[:3]!='leg':return (1,b,par,.5*(1-sstep(-.1,.22,v)),0)
        if v>.80 and ch[:3] in('for','shi'):return (1,b,ch,.5*sstep(.80,1.05,v),0)
        return (1,b,b,0,0)
    f.bone=b;return f
def h_joint(b,cw=None): return lambda co:(2,b,b,0,cw(co) if cw else 0)
def h_box(b): return lambda co:(3,b,b,0,0)
h_skull=lambda co:(4,'head','head',0,0)
h_hat=lambda co:(5,'head','head',0,0)
def h_skirt(cl=.55,leg=.72,y0=.66,y1=.36):
    return lambda co:(6,'pelvis','legL' if co.x>0 else 'legR',leg*(1-sstep(y1,y0,co.y))*sstep(.0,.10,abs(co.x)),cl*min(1,max(0,(.60-co.y)/.42)))
def h_cape(cl=.85): return lambda co:(7,'spine','spine',0,cl*min(1,max(0,(1.0-co.y)/.85))**1.3)
def h_mix(*fs): return lambda co:next(f for t,f in fs if t(co))(co)
class Suit(Model):
    def __init__(s,name,hide=(),neck=0): super().__init__(name);s.hang=h_trunk;s.hide=list(hide);s.neck=neck;s.tag={}
    def mesh(s,*a,**k):
        h=k.pop('hang',None) or s.hang;og=k.pop('orient',None);pt=a[2] if len(a)>2 else k.get('paint')
        if hasattr(pt,'zone') and k.get('zone') is None:k['zone']=pt.zone          # a paint that takes the wearer's own colour
        if not og and getattr(pt,'lin',0):og='-K' if h in(h_hat,h_skull) else '-'+getattr(h,'bone','T')
        ob=super().mesh(*a,**k);s.tag[ob.name]=h
        if og:          # an open shell: make sure it faces out
            me=ob.data;t=0;inn=og[0]=='-';og=og.lstrip('-')
            for p in me.polygons:
                c=p.center;o=(c-HC) if og=='K' else V3(c.x-(0 if og=='T' else AT[og].x),0,c.z-(0 if og=='T' else AT[og].z));t+=p.normal.dot(o)*p.area
            if (t<0)!=inn:me.flip_normals()
        return ob
    def finish(s,rays=56,reach=.05,strength=.55):
        V=[];T=[]
        for ob,*_ in s.parts: b=len(V);V+=[v.co.copy() for v in ob.data.vertices];T+=[tuple(b+i for i in p.vertices) for p in ob.data.polygons]
        bvh=BVHTree.FromPolygons(V,T);dirs=[]
        for i in range(rays): z=1-2*(i+.5)/rays;a=i*2.399963;q=math.sqrt(1-z*z);dirs.append(Vector((q*math.cos(a),q*math.sin(a),z)))
        out={};P=[];N=[];C=[];Z=[];G=[];I=[];s.nl=None
        def fine(ob):          # rivets, cords, edging: left off on phones
            A=[p.area for p in ob.data.polygons];return bool(A) and sum(A)/len(A)<1.3e-4
        order=sorted(s.parts,key=lambda q:fine(q[0]))
        for ob,paint,zone,aok in order:
            if s.nl is None and fine(ob):s.nl=len(I)
            me=ob.data;tag=me.attributes['tag'].data;cn=me.corner_normals;cache={};hang=s.tag[ob.name];hc={}
            for p in me.polygons:
                for li in p.loop_indices:
                    vi=me.loops[li].vertex_index;co=me.vertices[vi].co;n=Vector(cn[li].vector);key=(vi,round(n.x,2),round(n.y,2),round(n.z,2))
                    if key not in cache:
                        o=co+n*.0009;h=w=0
                        if aok>0:
                            for d in dirs:
                                c=d.dot(n)
                                if c<=.05:continue
                                w+=c;hit=bvh.ray_cast(o,d,reach)
                                if hit[0] is not None:h+=c*(1-hit[3]/reach)**.6
                        cache[key]=1-strength*aok*h/max(w,1e-6)
                    ao=cache[key];val=paint(co,n,tag[p.index].value)
                    if zone is None:c=np.clip(np.asarray(val)*np.array([ao**.85,ao,ao**.95]),0,1);z=255
                    else:c=np.array([min(1.98,val*ao)/2]*3);z=zone
                    if vi not in hc:hc[vi]=hang(co)
                    k=(vi,ob.name,round(n.x,2),round(n.y,2),round(n.z,2),*[int(round(q*255)) for q in c],z)
                    if k not in out:out[k]=len(P);P.append(tuple(co));N.append(tuple(n));C.append(tuple(c));Z.append(z);G.append(hc[vi])
                    I.append(out[k])
        s.data=(np.array(P),np.array(N),np.array(C),np.array(Z),np.array(I));s.G=G;s.nl=len(I) if s.nl is None else s.nl;print(s.name,'tris',len(I)//3,'lite',s.nl//3,'verts',len(P));return s
    def pack(s):
        d=super().pack();P=s.data[0];F=np.array([fit(g[0],g[1],*p) for g,p in zip(s.G,P)]);lo=F.min(0);sz=np.maximum(F.max(0)-lo,1e-6);q=np.round((F-lo)/sz*65535).astype('<u2')
        b=lambda a:base64.b64encode(a.tobytes()).decode();d['lo']=[round(float(x),5) for x in lo];d['sz']=[round(float(x),5) for x in sz];d['p']=b(q)
        g=np.array([[g[0],BI[g[1]],BI[g[2]],min(255,max(0,round(g[3]*255))),min(255,max(0,round(g[4]*255)))] for g in s.G],dtype='u1');d['g']=b(g);d['hide']=s.hide;d['neck']=1 if any(h[0]=='T' and h[2]>8 for h in s.hide) else s.neck;d['nl']=s.nl;s.cloakroom(d,P);return d
    def cloakroom(s,d,P):          # how far a cloak has to stand off from this top
        g=s.G
        F=[(q,fit(q[0],q[1],*p)) for q,p in zip(g,P)];fo=[f[2] for q,f in F if q[0]==1 and q[1][:3]=='for' and .45<f[1]<.93];sh_=[f[2] for q,f in F if q[0]==1 and q[1][:3]=='shi' and .45<f[1]<.95]
        if fo:d['sl']=round(max(fo),3)          # how thick the sleeve and the trouser are, for gloves and boots to go over
        if sh_:d['tr']=round(max(sh_),3)
        if not any(q[0]==0 and p[1]>.95 for q,p in zip(g,P)):return
        me=s.data;I=me[4];Q=[V3(*p) for p in P];S_=[]
        for i in range(0,len(I),3):
            a,b,c=Q[I[i]],Q[I[i+1]],Q[I[i+2]]
            if g[I[i]][1][:3] in('for','han','hea') :continue
            S_+=[(q,g[I[i]][1]) for q in(a,b,c,(a+b)/2,(b+c)/2,(a+c)/2)]
        by=[0]*9
        for q,bone in S_:
            t=math.atan2(q.x,q.z)
            if abs(t)<1.25 or bone[:3]=='arm' or q.y>1.10:continue
            u=max(0,min(8,(1.08-q.y)/.12));u01=max(0,min(1,(1.10-q.y)/.94));cape_=lk(RF['trunk'],t,(max(q.y,AT['spine'].y)-Y0)/(Y1-Y0))+.030+.075*u01**1.1-.030*u01**.8-.008;need=math.hypot(q.x,q.z)+.006-cape_
            for i in(int(u),min(8,int(u)+1)):by[i]=max(by[i],need)
        d['over']=[round(x,3) for x in by] if max(by)>.002 else 0;sh=[]
        for q,bone in S_:
            for k in LR:
                A=AT['arm'+k];v=q-A
                if v.length>.30 or q.x*A.x<=0 or abs(q.x)<.07 or v.y<.0 or v.length<.03:continue
                hit=_mantle().ray_cast(A,v.normalized(),.6)[0]
                if hit is not None:sh.append(v.length-(hit-A).length+.010)
        sh.sort();d['sh']=round(max(0,min(.14,sh[int(len(sh)*.985)] if sh else 0)),3)
_MB=[]
def _mantle():
    if not _MB:
        import a_cloak;V=[];F=[];R=a_cloak.mring();n=len(R[0])
        for r in R:V+=r
        for i in range(len(R)-1):
            for j in range(n):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        _MB.append(BVHTree.FromPolygons(V,F))
    return _MB[0]
def fit(mode,b,x,y,z):
    if mode==0:th=math.atan2(x,z);return (th,y,math.hypot(x,z)-Rt(th,y))
    if mode==1:A,B=AT[b],AT[END[b]];th=math.atan2(x-A.x,z-A.z);v=(A.y-y)/(A.y-B.y);return (th,v,math.hypot(x-A.x,z-A.z)-Rl(b,th,v))
    if mode==2:A=AT[b];return (x-A.x,y-A.y,z-A.z)
    if mode==3:q=RF['box'][b];return ((x-q[0])/(q[3]-q[0]),(y-q[1])/(q[4]-q[1]),(z-q[2])/(q[5]-q[2]))
    if mode in(4,5):dx,dy,dz_=x-HC.x,y-HC.y,z-HC.z;r=math.sqrt(dx*dx+dy*dy+dz_*dz_) or 1e-6;th=math.atan2(dx,dz_);v=math.acos(max(-1,min(1,-dy/r)))/pi;return (th,v,r-Rk(th,v,mode==5))
    if mode==6:return (x/RF['hipx'],y,z/RF['hipz'])
    th=math.atan2(x,z);return (th,y,math.hypot(x,z)-lk(RF['trunk'],th,(max(y,AT['spine'].y)-Y0)/(Y1-Y0)))
# ---- surfaces
def tring(y,d,n=28,a0=0,a1=TAU,ends=False): 
    N=n if not ends else n+1;return [T_(a0+(a1-a0)*j/n,y(a0+(a1-a0)*j/n) if callable(y) else y,d(a0+(a1-a0)*j/n) if callable(d) else d) for j in range(N)]
def trunk(m,rows,paint,n=28,a0=None,a1=None,**k):
    """rows top to bottom or bottom to top: (y or y(th), d or d(th)). A whole ring unless a0, a1 are given."""
    part=a0 is not None;m.loft([tring(y,d,n,a0 or 0,a1 if part else TAU,part) for y,d in rows],paint,caps=False,closed=not part,**{**dict(angle=50,orient='T'),**k})
def limb(m,b,rows,paint,n=14,a0=None,a1=None,**k):
    part=a0 is not None;A0=a0 or 0;A1=a1 if part else TAU;N=n+1 if part else n
    m.loft([[L_(b,A0+(A1-A0)*j/n,v(A0+(A1-A0)*j/n) if callable(v) else v,d(A0+(A1-A0)*j/n) if callable(d) else d) for j in range(N)] for v,d in rows],paint,caps=False,closed=not part,**{**dict(angle=50,hang=h_limb(b),orient=b),**k})
def skirt(m,rows,paint,n=32,a0=None,a1=None,wav=0,fold=9,hang=None,sx=1.10,sz=.92,yr=None,**k):
    """rows (y, r): loose cloth below the belt; wav makes folds that deepen toward the hem"""
    part=a0 is not None;A0=a0 or 0;A1=a1 if part else TAU;N=n+1 if part else n;yt,yb=yr or (rows[0][0],rows[-1][0])
    m.loft([[V3(math.sin(t)*r*sx*(1+wav*sstep(yt,yb,y)*math.cos(t*fold)),y+0,math.cos(t)*r*sz*(1+wav*sstep(yt,yb,y)*math.cos(t*fold))) for j in range(N) for t in[A0+(A1-A0)*j/n]] for y,r in rows],paint,caps=False,closed=not part,**{**dict(angle=60,hang=hang or h_skirt(),orient='T'),**k})
def helm(m,low,rows,d,paint,n=32,thick=.012,hat=False,top=None,wall=True,a0=None,a1=None,**k):
    """a shell round the skull. low(th): how far down it comes (0 chin .. 1 crown). d(th,v): off the skin"""
    part=a0 is not None;A0=a0 or 0;A1=a1 if part else TAU;N=n+1 if part else n;D0=d if callable(d) else (lambda th,v:d);R=[];ear=0 if hat or low(1.57)>.45 else k.pop('ear',.026)
    k.pop('ear',0);D=(lambda th,v:D0(th,v)+ear*math.exp(-((abs((th+pi)%TAU-pi)-1.57)/.36)**2-((v-.40)/.16)**2)) if ear else D0
    if wall:R.append([K_(t,low(t)+.004,D(t,low(t))-thick,hat) for j in range(N) for t in[A0+(A1-A0)*j/n]])
    for i in range(rows+1):
        u=i/rows
        if u>=1 and not top:R.append([K_(t,.985,D(t,.985),hat) for j in range(N) for t in[A0+(A1-A0)*j/n]]);continue
        R.append([K_(t,lerp(low(t),top or 1,u**.92),D(t,lerp(low(t),top or 1,u**.92)),hat) for j in range(N) for t in[A0+(A1-A0)*j/n]])
    m.loft(R,paint,caps=False,closed=not part,**{**dict(angle=45,hang=h_hat if hat else h_skull,orient='K'),**k})
    if not top:c=[K_(A0+(A1-A0)*j/n,.985,D(0,.985),hat) for j in range(N)];tp=K_(0,1,D(0,1),hat);m.mesh(c+[tp],[(j,(j+1)%N,N) for j in range(N if not part else N-1)],paint,tags=[900]*(N if not part else N-1),hang=k.get('hang') or (h_hat if hat else h_skull),angle=45,orient='K')
def curve(m,P,r,paint,seg=6,**k): m.tube([V3(*p) for p in P],r,seg,paint,**{**dict(angle=60),**k})
def seam(m,f,u0,u1,n,r,paint,seg=6,**k): m.tube([f(lerp(u0,u1,i/n)) for i in range(n+1)],r,seg,paint,**{**dict(angle=60),**k})
def hoopT(m,y,d,r,paint,n=28,seg=6,sq=1,**k):          # a cord or rolled edge round the trunk
    P=[T_(TAU*j/n,y(TAU*j/n) if callable(y) else y,d(TAU*j/n) if callable(d) else d) for j in range(n+1)];m.tube(P,r,seg,paint,squash=sq,caps=False,**{**dict(angle=60),**k})
def hoopL(m,b,v,d,r,paint,n=14,seg=6,sq=1,**k): P=[L_(b,TAU*j/n,v(TAU*j/n) if callable(v) else v,d) for j in range(n+1)];m.tube(P,r,seg,paint,squash=sq,caps=False,**{**dict(angle=60,hang=h_limb(b)),**k})
def beltT(m,y,h,d,paint,n=28,t=.006,**k): trunk(m,[(y+h/2,d-t),(y+h/2-.002,d),(y-h/2+.002,d),(y-h/2,d-t)],paint,n=n,**{**dict(angle=40),**k})
def buckle(m,th,y,d,s,mt,**k):
    M=onT(th,y,d);P=[(-s,-s*.8),(s,-s*.8),(s,s*.8),(-s,s*.8)];I=[(x*.58,q*.55) for x,q in P]
    for i in range(4):a,b=P[i],P[(i+1)%4];m.tube([M@V3(a[0],a[1],.004),M@V3(b[0],b[1],.004)],s*.24,6,mt,angle=40,**k)
    m.tube([M@V3(-s*.9,0,.006),M@V3(s*.8,0,.007)],s*.14,5,mt,angle=40,**k)
def studsT(m,L,d,r,p,**k):
    for th,y in L:stud(m,onT(th,y,d)@RX(pi/2),r,zone=None,paint=p,seg=7)
def furband(m,pts,L,cols,out=.5,seed=3,w=1.0,hang=None,sw=0):
    """tufts from a run of (place, outward, down) frames"""
    r=random.Random(seed);c=[srgb(x) for x in cols];n=len(pts)
    for i,(p,o,dn) in enumerate(pts):
        nx=pts[(i+1)%n][0];side=(nx-p);wd=max(.008,min(.05,side.length))*w;side=side.normalized() if side.length>1e-6 else V3(1,0,0);l=L*r.uniform(.8,1.2);R=[]
        for j in range(4):u=j/3;q=p+o*(l*out*.6*math.sin(u*2.3))+dn*(l*u*.95)-dn*.004+side*r.uniform(-.1,.1)*wd*0;W=wd*(1-u)**.65+.0004;R.append([q-side*W,q+o*W*.55,q+side*W,q-o*W*.3])
        C=c[(i*5+i//3)%len(c)]*r.uniform(.94,1.06);m.loft(R,lambda co,nn,t,C=C:C*(1.08 if t%4 in(0,1) else .84),angle=50,ao=.6,**({'hang':hang} if hang else {}))
def furT(m,y,d,L,cols,n=26,out=.5,dn=-1,seed=3,a0=0,a1=TAU,**k): furband(m,[(T_(t,y(t) if callable(y) else y,d),V3(math.sin(t),0,math.cos(t)),V3(0,dn,0)) for i in range(n) for t in[a0+(a1-a0)*i/n]],L,cols,out,seed,**k)
def furL(m,b,v,d,L,cols,n=12,out=.5,dn=-1,seed=3,**k): furband(m,[(L_(b,t,v,d),V3(math.sin(t),0,math.cos(t)),V3(0,dn,0)) for i in range(n) for t in[TAU*i/n]],L,cols,out,seed,hang=h_limb(b),**k)
LR=('L','R');sg=lambda s:1 if s=='L' else -1
def both2(f):
    for s in LR:f(s,sg(s))
def scalesT(m,y1,y0,rows,n,d,paint,drop=1.35,lift_=.008,tip='round',a0=None,a1=None,hang=None,**k):
    """rows of overlapping scales round the trunk, top row last"""
    for r in range(rows):
        yt=lerp(y0,y1,(r+1)/rows);h=(y1-y0)/rows*drop;part=a0 is not None;A0=a0 or 0;A1=a1 if part else TAU;off_=.5*(r%2);R=[[],[],[]];N=n*2+(1 if part else 0)
        for j in range(N):
            t=A0+(A1-A0)*(j/2+off_*1)/n;lo=1 if j%2 else (.62 if tip=='round' else .45);R[0].append(T_(t,yt+.004,d-.004));R[1].append(T_(t,yt-h*.5*lo,d+lift_*.7));R[2].append(T_(t,yt-h*lo,d+lift_))
        R.append([p+(V3(-p.x,0,-p.z).normalized()*.006) for p in R[2]]);m.loft(R,lambda co,nn,t,r=r:paint(co,nn,t//2+r*7),caps=False,closed=not part,angle=28,orient='T',**({'hang':hang} if hang else {}),**k)
def scalesS(m,y1,y0,rows,n,rad,paint,drop=1.3,lift_=.008,hang=None,sx=1.10,sz=.92,**k):
    for r in range(rows):
        yt=lerp(y0,y1,(r+1)/rows);h=(y1-y0)/rows*drop;R=[[],[],[],[]]
        for j in range(n*2):
            t=TAU*(j/2+.5*(r%2))/n;lo=1 if j%2 else .62
            for q,(yy,dd) in enumerate(((yt+.004,-.004),(yt-h*.5*lo,lift_*.7),(yt-h*lo,lift_),(yt-h*lo,lift_-.006))):rr=rad(yy)+dd;R[q].append(V3(math.sin(t)*rr*sx,yy,math.cos(t)*rr*sz))
        m.loft(R,lambda co,nn,t,r=r:paint(co,nn,t//2+r*7),caps=False,angle=28,hang=hang or h_skirt(),orient='T',**k)
def scalesL(m,b,v0,v1,rows,n,d,paint,drop=1.35,lift_=.006,**k):
    for r in range(rows):
        vt=lerp(v1,v0,(r+1)/rows);h=(v1-v0)/rows*drop;R=[[],[],[],[]]
        for j in range(n*2):
            t=TAU*(j/2+.5*(r%2))/n;lo=1 if j%2 else .62
            for q,(vv,dd) in enumerate(((vt-.01,-.004),(vt+h*.5*lo,lift_*.7),(vt+h*lo,lift_),(vt+h*lo,lift_-.005))):R[q].append(L_(b,t,vv,d+dd))
        m.loft(R,lambda co,nn,t,r=r:paint(co,nn,t//2+r*7),caps=False,angle=28,hang=h_limb(b),orient=b,**k)
# ---- common pieces
def neckring(m,y,r,rz=None,n=28): return [V3(math.sin(TAU*j/n)*r,y,math.cos(TAU*j/n)*(rz or r)+.004) for j in range(n)]
def h_neck(co): return (2,'head','spine',1,0)          # placed from the neck, moves with the back
def yoke(m,y,d,paint,neck=.080,ny=1.150,n=28,lip=.006,**k):
    """closes a top from the ring (y,d) up over the shoulders to the neck"""
    A=tring(y,d,n);B=neckring(m,ny,neck,neck*.95,n);R=[A]
    for u in(.35,.68):R.append([a.lerp(b,u)+V3(0,.010*math.sin(pi*u),0) for a,b in zip(A,B)])
    R+=[B,neckring(m,ny-.010,neck-lip,None,n)]
    def hang(co): t=(co.y-(y if not callable(y) else y(0)))/(ny-(y if not callable(y) else y(0)));return h_neck(co) if math.hypot(co.x,co.z)<lerp(neck,.19,.5) else (0,'spine','spine',0,0)
    m.loft(R,paint,caps=False,hang=hang,**{**dict(angle=50,orient='T'),**k})
def sleeve(m,s,rows,paint,cap=True,n=14,**k):
    """rows (v,d) down the upper arm; cap rounds off the shoulder"""
    b='arm'+s
    if cap:
        A=AT[b];top=[[A+V3(math.sin(TAU*j/n)*r,h,math.cos(TAU*j/n)*r) for j in range(n)] for r,h in((.012,rows[0][1]+.070),(.050,rows[0][1]+.057))]
        ring=[L_(b,TAU*j/n,rows[0][0],rows[0][1]) for j in range(n)];hl=h_limb(b)
        m.loft(top+[ring],paint,caps=True,hang=lambda co:(2,b,'spine',.35,0) if co.y>A.y+.02 else hl(co),**{**dict(angle=50,orient=b),**k})
    limb(m,b,rows,paint,n=n,**k)
def pauldron(m,s,lames,paint,edge=None,n=11,sp=1.0,out=.0,ed=.005,a=(-2.0,2.0),**k):
    """a shoulder of lames. lames: (y0,y1,r0,r1) about the shoulder joint, top first; open toward the neck"""
    g=sg(s);A=AT['arm'+s]
    for i,(y0,y1,r0,r1) in enumerate(lames):
        rows=[]
        for u in(0,.35,.7,1):
            y=lerp(y0,y1,u);r=lerp(r0,r1,u**.8);rows.append([A+V3(g*(math.cos(t)*r*1.05+out),y,math.sin(t)*r*sp) for j in range(n+1) for t in[lerp(a[0],a[1],j/n)]])
        ins=[[p+(V3(A.x+g*out,p.y,A.z)-p).normalized()*.008 for p in r] for r in rows[::-1]]
        m.loft(rows+ins+[rows[0]],paint,caps=False,closed=False,hang=(lambda co,s=s:(2,'arm'+s,'spine',.45,0)),**{**dict(angle=30),**k})
        if edge:m.tube(rows[-1],ed,6,edge,angle=60,hang=(lambda co,s=s:(2,'arm'+s,'spine',.45,0)))
def dome(m,s,r,h,paint,edge=None,y=-.02,out=.0,sp=1.0,n=16,rows=5,flat_=1,ed=.0055,**k):
    """a round shoulder cap over the joint, leaning outward"""
    g=sg(s);A=AT['arm'+s];M=Matrix.Translation(A+V3(g*out,y,0))@RZ(-g*.42);H=lambda co:(2,'arm'+s,'spine',.45,0)
    R=[[M@V3(math.sin(TAU*j/n)*r*math.cos(p),h*math.sin(p),math.cos(TAU*j/n)*r*math.cos(p)*sp) for j in range(n)] for p in[(pi/2)*i/rows for i in range(rows)]]+[[M@V3(math.sin(TAU*j/n)*r*.06,h,math.cos(TAU*j/n)*r*.06*sp) for j in range(n)]]
    m.loft([[M@V3(math.sin(TAU*j/n)*r*.92,.004,math.cos(TAU*j/n)*r*.92*sp) for j in range(n)]]+R,paint,caps=True,hang=H,**{**dict(angle=40),**k})
    if edge:m.tube(R[0]+[R[0][0]],ed,6,edge,angle=60,caps=False,hang=H)
    return M
TIGHT={'chest':[['spine',.70,9],['pelvis',.60,9]],'arms':[['arm',-9,1.2]],'fores':[['fore',-9,1.2]]}
def hides(*a): return [x for q in a for x in q]
H_CH=[['T',.585,9]];H_AR=[['arm',-9,9]];H_FO=[['fore',-9,9]];H_LG=[['leg',-9,9]];H_SH=[['shin',-9,9]];H_FT=[['foot',-9,9]];H_HN=[['hand',-9,9]];H_PV=[['T',-9,9]]
def _hung(fn):
    def w(m,*a,hang=None,**k):
        old=m.hang;m.hang=hang or old
        try:return fn(m,*a,**k)
        finally:m.hang=old
    return w
for _n in('stud','ball','torus','gem','leaf','feather','crystal','skull','gear','flame','slab','edged','tassel','ribbon','chain','rod','fur','plate'): globals()[_n]=_hung(globals()[_n])
