# soft.py: living bodies. Rounded parts are melted into one another (a distance field), skinned as one smooth surface, cut cleanly along
# the edges of its markings, and hung on its bones by nearness. Metres, +Y up, the beast faces +Z and its left is +X.
from w_jewel import *
from skimage import measure
import array
F32=np.float32
def _a(p):return np.array(p,F32)
class Blob:
    def __init__(s,name,bones):
        s.name=name;s.bones=bones;s.bn=list(bones);s.gr=[];s.cur=None;s.marks=[];s.hard={};s.cl=None;s.group(.05)
    def J(s,b):return V3(*s.bones[b][1])
    # parts belong to groups; a group melts inside itself by each part's k and into the rest by its own k
    def group(s,k=.05,pair=0):s.cur=dict(k=k,p=[],pair=pair);s.gr.append(s.cur);return s
    def cap(s,b,a,c,ra,rb=None,k=.05,sq=None,R=None):s.cur['p'].append(('c',b,_a(a),_a(c),ra,ra if rb is None else rb,k,_a(sq) if sq else None,R));return s
    def ell(s,b,c,r,R=None,k=.05):s.cur['p'].append(('e',b,_a(c),_a(r if hasattr(r,'__len__') else(r,r,r)),None,None,k,None,np.array(R.to_3x3(),F32) if R else None));return s
    def cut(s,b,c,r,R=None,k=.03):s.cur['p'].append(('x',b,_a(c),_a(r if hasattr(r,'__len__') else(r,r,r)),None,None,k,None,np.array(R.to_3x3(),F32) if R else None));return s
    def chain(s,b,pts,rad,k=.05,sq=None):       # a limb or a tail through points, one bone or a list of them
        n=len(pts)
        for i in range(n-1):s.cap(b if isinstance(b,str) else b[i],pts[i],pts[i+1],rad[i],rad[i+1],k,sq)
        return s
    def both(s,f):                               # the same thing on either side, never melted into its twin
        f(1);s.cur['p'].append(('|',));f(-1);return s
    @staticmethod
    def prim(q,P):
        t=q[0]
        if t=='c':
            a,c,ra,rb,sq=q[2],q[3],q[4],q[5],q[7]
            if sq is not None:m=float(sq.min());P=P/sq;a=a/sq;c=c/sq;ba=c-a;pa=P-a;h=np.clip(pa@ba/max(1e-9,float(ba@ba)),0,1);return (np.sqrt(((pa-h[...,None]*ba)**2).sum(-1))-(ra+(rb-ra)*h)/float(sq.max()))*m
            ba=c-a;pa=P-a;h=np.clip(pa@ba/max(1e-9,float(ba@ba)),0,1);return np.sqrt(((pa-h[...,None]*ba)**2).sum(-1))-(ra+(rb-ra)*h)
        p=P-q[2]
        if q[8] is not None:p=p@q[8]
        r=q[3];k0=np.sqrt(((p/r)**2).sum(-1));k1=np.sqrt(((p/(r*r))**2).sum(-1));return k0*(k0-1)/np.maximum(k1,1e-6)
    @staticmethod
    def smin(a,b,k):
        if k<=0:return np.minimum(a,b)
        h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
    def field(s,P):
        D=None
        for g in s.gr:
            sub=[None];
            for q in g['p']:
                if q[0]=='|':sub.append(None);continue
                d=s.prim(q,P)
                if q[0]=='x':k=q[6];e=sub[-1];h=np.maximum(k-np.abs(e+d),0)/k;sub[-1]=np.maximum(e,-d)+h*h*k*.25;continue
                sub[-1]=d if sub[-1] is None else s.smin(sub[-1],d,q[6])
            sub=[x for x in sub if x is not None]
            if not sub:continue
            G=sub[0]
            for x in sub[1:]:G=np.minimum(G,x)
            D=G if D is None else s.smin(D,G,g['k'])
        return D
    def near(s,P):                              # how far each bone's own parts are from each point
        o=np.full((len(P),len(s.bn)),9.,F32)
        for g in s.gr:
            for q in g['p']:
                if q[0] in 'ce':j=s.bn.index(q[1]);o[:,j]=np.minimum(o[:,j],s.prim(q,P))
        return o
    def grad(s,P,e=.0012):
        G=np.stack([s.field(P+_a(v)*e)-s.field(P-_a(v)*e) for v in((1,0,0),(0,1,0),(0,0,1))],-1);return G/np.maximum(np.sqrt((G*G).sum(-1,keepdims=True)),1e-9)
    # markings that follow parts: everything within `far` of the last n parts of a group (a mane, a mask, a glove)
    def markp(s,name,g=None,far=.004,n=None):
        L=[q for q in (g or s.cur)['p'] if q[0] in 'ce'];L=L[-n:] if n else L;s.marks.append((name,lambda P:far-np.min([s.prim(q,P) for q in L],0)));return s
    # patches laid on the skin after it is made: rosettes, spots, warts, scales. each: (centre, [(u,v)...], colour or brightness, zone, lift)
    def decals(s,L):s.dec=getattr(s,'dec',[])+L;return s
    def scatter(s,n,gap,ok,seed=1):              # well-spread places on the skin, where ok(p, n) says so
        rnd=np.random.RandomState(seed);a,b,c=s.P[s.T[:,0]],s.P[s.T[:,1]],s.P[s.T[:,2]];ar=np.sqrt((np.cross(b-a,c-a)**2).sum(-1));pk=rnd.choice(len(ar),n*14,p=ar/ar.sum());u=rnd.rand(n*14,1);v=rnd.rand(n*14,1);f=u+v>1;u=np.where(f,1-u,u);v=np.where(f,1-v,v);Q=(a[pk]+(b[pk]-a[pk])*u+(c[pk]-a[pk])*v).astype(F32);N=s.grad(Q);out=[]
        for q,m in zip(Q,N):
            if len(out)>=n:break
            if all(((q-o[0])**2).sum()>gap*gap for o in out) and ok(q,m):out.append((q,m))
        return out
    def onskin(s,p,d=None,sink=0):                # the nearest place on the skin to p (walked along the slope), sunk in by `sink`
        q=np.array(p,F32)[None]
        for _ in range(14):q=q-s.grad(q)*np.clip(s.field(q),-.03,.03)[:,None]
        g=s.grad(q)[0];return tuple(map(float,q[0]-g*sink)),tuple(map(float,g))
    # a marking: f(P) > 0 inside. `on` says which marks it may lie over
    def mark(s,name,f):s.marks.append((name,f));return s
    def piece(s,bone,f,**k):                    # something hard: teeth, claws, horns, eyes. f draws it, in place, on a Model
        m=s.hard.setdefault(bone,Model(s.name+'_'+bone));f(m);return s
    def skin(s,tris=4000,cell=None,sym=True,blend=.5):
        lo=np.full(3,9.);hi=-lo
        for g in s.gr:
            for q in g['p']:
                if q[0]=='c':
                    r=max(q[4],q[5])
                    for e in(q[2],q[3]):lo=np.minimum(lo,e-r);hi=np.maximum(hi,e+r)
                elif q[0]=='e':r=float(q[3].max());r=(q[3] if q[8] is None else r);lo=np.minimum(lo,q[2]-r);hi=np.maximum(hi,q[2]+r)
        lo-=.03;hi+=.03
        if sym:m=max(-lo[0],hi[0]);lo[0]=-m;hi[0]=m
        ext=hi-lo;cell=cell or (float(np.prod(ext))/1.5e6)**(1/3);n=np.ceil(ext/cell).astype(int)+1;ax=[lo[i]+(np.arange(n[i])*(ext[i]/(n[i]-1))) for i in range(3)]
        vol=np.empty(n,F32);YZ=np.stack(np.meshgrid(ax[1],ax[2],indexing='ij'),-1).astype(F32)
        half=(n[0]+1)//2 if sym else n[0];B=8
        for i in range(0,half,B):X=ax[0][i:i+B];Q=np.empty((len(X),*YZ.shape[:2],3),F32);Q[...,0]=X[:,None,None];Q[...,1:]=YZ;vol[i:i+B][:len(X)]=s.field(Q)
        if sym:
            for i in range(half,n[0]):vol[i]=vol[n[0]-1-i]
        V,F,_,_=measure.marching_cubes(vol,0,spacing=tuple(ext[i]/(n[i]-1) for i in range(3)));V=V+lo
        me=bpy.data.meshes.new('s');me.from_pydata(V.tolist(),[],F.tolist());ob=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(ob)
        # drop crumbs
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=cell*.12);bm.to_mesh(me);bm.free()
        md=ob.modifiers.new('d','DECIMATE');md.ratio=min(1,tris/max(1,len(me.polygons)));md.use_symmetry=sym;md.symmetry_axis='X';md.use_collapse_triangulate=True
        ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P=np.array([v.co[:] for v in ev.vertices],F32);T=np.array([p.vertices[:] for p in ev.polygons if len(p.vertices)==3],int)
        for _ in range(3):N=s.grad(P);d=s.field(P);P=P-N*np.clip(d,-cell,cell)[:,None]*.9
        P=P.astype(F32);N=s.grad(P);a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];fl=((np.cross(b-a,c-a)*(N[T[:,0]]+N[T[:,1]]+N[T[:,2]])).sum(-1)<0).mean()
        if fl>.5:T=T[:,::-1]
        s.P,s.N,s.T=P,N,T;s.tag=[()]*len(T)
        for nm,f in s.marks:s._slice(nm,f)
        s.N=s.grad(s.P);return s
    def _slice(s,nm,f):
        P=[tuple(p) for p in s.P];val=np.asarray(f(s.P),float);val=np.where(np.abs(val)<1e-5,1e-5,val);cache={};T=[];tag=[];new=[]
        def mid(i,j):
            k=(min(i,j),max(i,j))
            if k in cache:return cache[k]
            a,b=np.array(s.P[k[0]] if k[0]<len(s.P) else new[k[0]-len(s.P)],float),np.array(s.P[k[1]] if k[1]<len(s.P) else new[k[1]-len(s.P)],float);fa,fb=val[k[0]],val[k[1]];lo,hi=0.,1.;t=fa/(fa-fb)
            for _ in range(5):
                m=a+(b-a)*t;fm=float(f(m[None].astype(F32))[0])
                if fm*fa>0:lo=t
                else:hi=t
                t=(lo+hi)/2 if _<3 else t
            t=min(.96,max(.04,t));m=a+(b-a)*t;q=m[None].astype(F32);m=(q-s.grad(q)*np.clip(s.field(q),-.01,.01)[:,None])[0];new.append(m);cache[k]=len(s.P)+len(new)-1;return cache[k]
        for t,g in zip(s.T,s.tag):
            sg=[val[i]>0 for i in t];c=sum(sg)
            if c==0:T.append(t);tag.append(g);continue
            if c==3:T.append(t);tag.append(g+(nm,));continue
            o=[i for i in range(3) if sg[i]==(c==1)][0];A,B,C=t[o],t[(o+1)%3],t[(o+2)%3];ab,ac=mid(A,B),mid(A,C);gi=g+(nm,);one,two=(gi,g) if c==1 else(g,gi);T+=[(A,ab,ac),(ab,B,C),(ab,C,ac)];tag+=[one,two,two]
        s.P=np.array(P+[tuple(p) for p in new],F32);s.T=np.array(T,int);s.tag=tag
    def weights(s,P,blend=.045):
        o=s.near(P);n=len(P);par={b:s.bones[b][0] for b in s.bn};kin=np.zeros((len(s.bn),)*2,bool)
        for i,b in enumerate(s.bn):
            for j,c in enumerate(s.bn):kin[i,j]=par[b]==c or par[c]==b or (par[b] is not None and par[b]==par[c])
        a=o.argmin(1);da=o[np.arange(n),a];o2=np.where(kin[a],o,9.);o2[np.arange(n),a]=9.;b=o2.argmin(1);db=o2[np.arange(n),b];bl=s.blend if hasattr(s,'blend') else blend;x=np.clip((db-da)/bl,0,1);w=.5*(1-x*x*(3-2*x));w=np.where(db>8,0,w);b=np.where(w<=0,a,b);return a,b,w
    def ao(s,P,N,reach=.10,k=1.0):
        a=np.zeros(len(P),F32)
        for i in range(1,6):h=reach*i/5;a+=np.maximum(0,h-s.field(P+N*h))/h*(1.15-i*.17)
        return np.clip(1-k*a*.42,.25,1)
    # paint(P,N,tags)->(rgb or brightness, zone); gather everything in columns
    def bake(s,paint,aoK=1.0,cloth=None,reach=.10):
        col={};O=dict(P=[],N=[],C=[],Z=[],A=[],B=[],W=[],L=[]);I=[]
        ao=s.ao(s.P,s.N,reach,aoK);a,b,w=s.weights(s.P);L=cloth(s.P,s.N) if cloth else np.zeros(len(s.P))
        for t,g in zip(s.T,s.tag):
            for i in t:
                k=(int(i),g)
                if k not in col:
                    col[k]=len(O['P']);p,n=V3(*map(float,s.P[i])),V3(*map(float,s.N[i]));v,z=paint(p,n,g);v=np.asarray(v,float)*(ao[i] if z!=255 else np.array([ao[i]**.85,ao[i],ao[i]**.95]))
                    O['P'].append(tuple(p));O['N'].append(tuple(n));O['C'].append(tuple(np.clip(v,0,1)) if z==255 else (min(1.98,float(v))/2,)*3);O['Z'].append(z);O['A'].append(int(a[i]));O['B'].append(int(b[i]));O['W'].append(float(w[i]));O['L'].append(float(L[i]))
                I.append(col[k])
        for c0,uv,val,z,lift in getattr(s,'dec',[]):
            c0=np.asarray(c0,F32)[None];n0=s.grad(c0)[0];up=np.array([0,0,1.],F32) if abs(n0[2])<.8 else np.array([0,1.,0],F32);e1=np.cross(up,n0);e1/=np.linalg.norm(e1);e2=np.cross(n0,e1);Q=np.array([c0[0]]+[c0[0]+e1*u+e2*v for u,v in uv],F32)
            for _ in range(3):Q=Q-s.grad(Q)*np.clip(s.field(Q),-.03,.03)[:,None]
            G=s.grad(Q);ia,ib,iw=s.weights(Q);ka=s.ao(Q,G,reach,aoK);Q=Q+G*lift;o=len(O['P']);n=len(uv)
            for i in range(n+1):
                v=val(V3(*map(float,Q[i])),V3(*map(float,G[i]))) if callable(val) else val;O['P'].append(tuple(map(float,Q[i])));O['N'].append(tuple(map(float,G[i])));O['C'].append(tuple(np.clip(np.asarray(v)*ka[i],0,1)) if z==255 else (min(1.98,float(v)*float(ka[i]))/2,)*3);O['Z'].append(z);O['A'].append(int(ia[i]));O['B'].append(int(ib[i]));O['W'].append(float(iw[i]));O['L'].append(0.)
            for i in range(n):a_,b_,c_=o,o+1+i,o+1+(i+1)%n;q0,q1,q2=(np.array(O['P'][t]) for t in(a_,b_,c_));I+=[a_,b_,c_] if np.cross(q1-q0,q2-q0)@G[0]>0 else [a_,c_,b_]
        for bn,m in s.hard.items():
            if not m.parts:continue
            m.finish(rays=40,reach=.05,strength=.5,floor=False);P,N,C,Z,X=m.data;o=len(O['P']);j=0 if bn=='*' else s.bn.index(bn);n=len(P);O['P']+=[tuple(p) for p in P];O['N']+=[tuple(p) for p in N];O['C']+=[tuple(p) for p in C];O['Z']+=[int(z) for z in Z];O['L']+=[0]*n
            if bn=='*':                             # straps and cloth: no bone of their own, they go where the skin under them goes
                a_,b_,w_=s.weights(np.array([tuple(p) for p in P],F32));O['A']+=[int(q) for q in a_];O['B']+=[int(q) for q in b_];O['W']+=[float(q) for q in w_]
            else:O['A']+=[j]*n;O['B']+=[j]*n;O['W']+=[0]*n
            I+=[int(x)+o for x in X]
        s.O=O;s.I=I;print(s.name,'tris',len(I)//3,'verts',len(O['P']));return s
    def pack(s):
        O=s.O;P=np.array(O['P']);N=np.array(O['N']);C=np.array(O['C']);Z=np.array(O['Z']);lo=P.min(0);sz=np.maximum(P.max(0)-lo,1e-6);b=lambda a:base64.b64encode(a.tobytes()).decode()
        c=np.round(np.where(Z[:,None]==255,np.where(C<=.0031308,C*12.92,1.055*np.maximum(C,1e-9)**(1/2.4)-.055),C)*255)
        return dict(lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz],p=b(np.round((P-lo)/sz*65535).astype('<u2')),n=b(np.round(N*127).astype('i1')),c=b(c.astype('u1')),z=b(Z.astype('u1')),i=b(np.array(s.I).astype('<u2')),
            a=b(np.array(O['A']).astype('u1')),b=b(np.array(O['B']).astype('u1')),w=b(np.round(np.array(O['W'])*255).astype('u1')),l=b(np.round(np.array(O['L'])*255).astype('u1')),meta=getattr(s,'meta',{}),bones=[[n,-1 if s.bones[n][0] is None else s.bn.index(s.bones[n][0]),*[round(float(x),4) for x in s.bones[n][1]]] for n in s.bn])
# ---------- things every beast needs ----------
def aim_(p,d):return Matrix.Translation(V3(*p))@V3(0,1,0).rotation_difference(V3(*d).normalized()).to_matrix().to_4x4()
def eye(m,p,r,d,iris=0xd8a030,pup=.46,ir=.86,rim=0x16100e,deep=.55,glint=1,slit=0,white=None,gl=V3(.35,.75,.55)):
    M=aim_(p,d);A=[0,.02,pup*.98,pup*1.02,ir*.98,ir*1.02,1.28,1.6];K=[0,0,0,1,1,2,2,2];ic=C(iris);rc=C(rim);wc=C(white) if white else rc
    def paint(co,n,t):
        i=t//1000
        if i<2:return C(0x0c0808)
        if i<4:return ic*(.62+.55*(.5+.5*n.y)) if white is None or i<4 else wc
        return wc if white and i<6 else rc
    if slit:                  # a cat's or a snake's: the dark is a tall narrow gap
        m.lathe([(r*math.sin(a*1.02),r*math.cos(a*1.02)*deep) for a in(0,.3,.6,ir,ir+.03,1.25,1.6)],20,lambda co,n,t:ic*(.62+.55*(.5+.5*n.y)) if t//1000<3 else rc,M=M,ringtag=True,zone=None,angle=80,ao=.3)
        L=M.inverted()
        up=(L.to_3x3()@V3(0,1,0));up=V3(up.x,0,up.z).normalized();sd=V3(up.z,0,-up.x);P=[];n=10
        for j in range(n+1):u=lerp(-.72,.72,j/n);w=.17*(1-(u/.74)**2)*slit;P.append((u,w))
        V=[M@((up*u+sd*w*s_)*r+V3(0,r*deep*math.sqrt(max(0,1-u*u-w*w))+r*.03,0)) for u,w in P for s_ in(-1,1)];m.mesh(V,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(n)],hexc(0x0a0606),angle=180,ao=0)
    else:m.lathe([(r*math.sin(a),r*math.cos(a)*deep) for a in A],20,paint,M=M,ringtag=True,zone=None,angle=80,ao=.3)
    if glint:
        L=M.inverted().to_3x3();g=(L@V3(gl.x*(1 if p[0]>0 else 1),gl.y,gl.z)).normalized();g=(V3(0,1,0)*1.35+g).normalized();q=V3(g.x,g.y*deep,g.z)*r*1.05;ball(m,r*.20,hexc(0xffffff),M=M@Matrix.Translation(q),seg=8,rows=5,zone=None,ao=0)
def claw(m,p,d,L,r,col=0x2e2620,up=V3(0,1,0),hook=.5,seg=6):
    d=V3(*d).normalized();p=V3(*p);P=[p,p+d*L*.45-up*L*.05*hook,p+d*L*.8-up*L*.28*hook,p+d*L-up*L*.55*hook];m.tube(P,lambda u:r*(1-u)**.8+r*.06,seg,lambda co,n,t:C(col)*(.75+.5*(.5+.5*n.y)),angle=60,zone=None)
def horn(m,pts,r,col,tip=None,seg=9,k=6,ring=0,sq=1):
    P=spline([V3(*p) for p in pts],k);n=len(P);T=C(tip if tip is not None else col);A=C(col);pr=[p.copy() for p in P]
    def pt(co,nn,t):u=min(range(n),key=lambda i:(P[i]-co).length_squared)/(n-1);return lerp(A,T,sstep(.35,1,u))*(.72+.5*(.5+.5*nn.y))*(1-.16*(math.sin(u*ring*TAU)>.35) if ring else 1)
    m.tube(P,lambda u:r*(1-u**1.4)+r*.05,seg,pt,squash=sq,angle=60,zone=None)
def tooth(m,p,d,L,r,col=0xf4ecd4):
    p=V3(*p);d=V3(*d).normalized();m.tube([p-d*L*.15,p+d*L*.4,p+d*L],lambda u:r*(1-u)**.7+r*.04,6,lambda co,n,t:C(col)*(.80+.3*(.5+.5*n.y)),angle=60,zone=None)
def fur(a=.74,b=1.14,nz=.05,f=16):return lambda p,n:lerp(a,b,sstep(-.9,.9,n.y))*(1+nz*noise(p,f))

def blot(r,n=7,wob=.18,seed=0,sx=1,sy=1,rot=0):
    rnd=random.Random(seed);P=[]
    for i in range(n):a=TAU*i/n;q=r*(1+wob*(rnd.random()*2-1));x,y=q*sx*math.cos(a),q*sy*math.sin(a);P.append((x*math.cos(rot)-y*math.sin(rot),x*math.sin(rot)+y*math.cos(rot)))
    return P
