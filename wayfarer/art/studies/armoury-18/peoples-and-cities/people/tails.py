# tails.py: tails, wings, a key in the back: they hang on the plain body, in metres
import sys;sys.path.insert(0,'/home/claude/hd/people')
from kin import *
def strands(P,R,n,l,w,role,seed=3,rows=6,spread=.9,joint='tail',tone=1.):
    # fur along a tail: rows of pointed tufts lying back
    c=cr(np.array(P,np.float32),40);g=np.random.default_rng(seed);T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];o=[]
    for r in range(rows):
        i=int((r+.3)/rows*34);p,t=c[i],T[i];u=np.cross(t,[1,0,0]);u/=np.linalg.norm(u);v=np.cross(t,u);rad=float(np.interp(i/39,np.linspace(0,1,len(R)),R))
        for k in range(n):
            a=2*math.pi*(k+.5*(r%2))/n+g.uniform(-.1,.1);d=u*math.cos(a)+v*math.sin(a);b=p+d*rad*.55;L=l*g.uniform(.85,1.15)*(.75+.5*math.sin(math.pi*(r+1)/(rows+1)));o.append(leaf([b,b+d*rad*spread*.7+t*L*.45,b+d*rad*spread*.45+t*L],w,role,w*.38,tone=tone*(1+g.uniform(-.10,.08)),flat=tuple(d),n=5,joint=joint,point=.7,root=.5))
    return o
def tail(kind='fur',L=1.):
    r=np.array([0,.735,-.088]);q=lambda *a:r+np.array(a)*L
    if kind=='fur':
        P=[r+np.array([0,0,.03]),q(0,.015,-.08),q(0,-.03,-.18),q(0,-.13,-.26),q(0,-.25,-.29),q(0,-.34,-.27)];R=[.022*L,.034*L,.052*L,.056*L,.040*L,.008];return [tube(P,R,'skin',14,9,joint='tail')]+strands(P,R,9,.12*L,.036*L,'skin',rows=6)+strands([P[3],P[4],P[5]],[.05*L,.04*L,.01],8,.12*L,.034*L,'acc',seed=5,rows=3)
    if kind=='dragon':
        P=[r+np.array([0,0,.04]),q(0,-.05,-.10),q(0,-.20,-.22),q(0,-.40,-.30),q(0,-.56,-.38),q(0,-.60,-.50),q(0,-.55,-.60)];R=[.060*L,.052*L,.042*L,.032*L,.022*L,.013*L,.003];o=[tube(P,R,'skin',22,10,joint='tail')];c=cr(np.array(P,np.float32),30);T=np.gradient(c,axis=0)
        for i in range(3,27,3): t=T[i]/np.linalg.norm(T[i]);u=np.cross([1,0,0],t);u/=np.linalg.norm(u);rad=float(np.interp(i/29,np.linspace(0,1,7),R));o.append(tube([c[i]+u*rad*.6,c[i]+u*(rad+.022*L)+t*.012,c[i]+u*(rad+.036*L)+t*.036],[.013*L*(1-.5*i/29),.008*L,.001],'horn',5,5,joint='tail'))
        return o
    if kind=='fin':
        P=[r+np.array([0,0,.03]),q(0,-.03,-.09),q(0,-.12,-.20),q(0,-.24,-.29),q(0,-.33,-.38)];R=[.036*L,.032*L,.023*L,.013*L,.003];o=[tube(P,R,'skin',14,8,joint='tail')];c=cr(np.array(P,np.float32),18);T=np.gradient(c,axis=0)
        for sg in (1,-1):
            for f in (1,-1):
                V=[];F=[];C=[]
                for i in range(18): t=T[i]/np.linalg.norm(T[i]);u=np.cross([1,0,0],t)*sg;u/=np.linalg.norm(u);h=(.075*math.sin(math.pi*min(1,(i+1)/17))**.7*(1+.12*math.sin(i*2.1))+.004)*L*(1. if sg>0 else .62);V+=[c[i]+u*.004+np.array([.006*f,0,0]),c[i]+u*h*.6+np.array([.003*f,0,0]),c[i]+u*h];C+=[.72,.92,1.10]
                for i in range(17):
                    for k in range(2): a=i*3+k;b=a+3;F+=[(a,b,b+1),(a,b+1,a+1)]
                V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F)
                if N[:,0].mean()*f<0: F=F[:,::-1];N=-N
                o.append((V,N,np.repeat(np.array(C,np.float32)[:,None],3,1),F,'acc','tail'))
        return o
    if kind=='plume':
        o=[];g=np.random.default_rng(4)
        for i,(x,l,ro) in enumerate(((0,.62,'hair'),(.045,.56,'acc2'),(-.045,.56,'acc2'),(.085,.47,'skin'),(-.085,.47,'skin'),(.03,.50,'acc'),(-.03,.50,'acc'))):
            b=r+np.array([x*.35,.0,.012]);o.append(leaf([b,b+np.array([x*.5,-.02,-.07])*L,b+np.array([x*1.3,-.5*l*.6,-.17])*L,b+np.array([x*1.9,-l*.92,-.20-.03*(i%2)])*L],.030*L,ro,.007,tone=1+g.uniform(-.06,.06),flat=(x*2,.35,-1),n=11,joint='tail',point=.45,root=.35))
            e=b+np.array([x*1.9,-l*.90,-.202-.03*(i%2)])*L
            if i<3: o.append(leaf([e+np.array([0,.055,-.008]),e+np.array([0,.0,-.010]),e+np.array([0,-.045,-.012])],.036*L,'acc',.008,flat=(0,.2,-1),n=6,joint='tail',point=.4,root=.4))
        return o
    if kind=='tuft':
        P=[r+np.array([0,0,.03]),q(0,-.02,-.07),q(0,-.14,-.15),q(.02,-.30,-.17),q(.05,-.42,-.21)];o=[tube(P,[.022*L,.018*L,.013*L,.010*L,.007],'skin',14,7,joint='tail',tip=False)];e=np.array(P[-1]);d=np.array([.03,-.08,-.03]);g=np.random.default_rng(2)
        for i in range(8): a=2*math.pi*i/8;s=np.array([math.cos(a),0,math.sin(a)])*.022;o.append(leaf([e-d*.2,e+s+d*.45,e+s*.6+d*g.uniform(1.0,1.25)],.018,'hair',.009,tone=1+g.uniform(-.1,.1),flat=tuple(s),n=5,joint='tail'))
        return o
def wing_(root,O,cols,veins,joint,sd,nu=9,nv=7,thick=.0025):
    # O: the outline as (along, half breadths up and down); cols(u, v) -> (role, tone); a flat wing seen from both sides
    pass
def wings(kind='bee',L=1.):
    o=[]
    for sd in (1,-1):
        for w,(root,ax,up,ln,br) in enumerate((((.028,1.090,-.092),(.86,.42,-.30),(-.30,.90,.10),.40,.105),((.026,1.030,-.088),(.88,-.28,-.36),(.25,.92,.15),.29,.085)) if kind=='bee' else (((.028,1.085,-.090),(.80,.50,-.33),(-.45,.86,.10),.46,.20),((.026,1.010,-.086),(.82,-.42,-.36),(.42,.86,.18),.36,.17))):
            root=np.array(root);a=np.array(ax,float);a/=np.linalg.norm(a);u=np.array(up,float);u-=u@a*a;u/=np.linalg.norm(u);n=np.cross(a,u);ln*=L;br*=L;NU,NV=(13,9) if kind!='bee' else (11,7);P=[];col=[];rol=[]
            for i in range(NU):
                t=i/(NU-1)
                if kind=='bee': hw=br*math.sin(math.pi*min(1,t**.62*.98+.02))**.75+.004
                else: hw=br*(math.sin(math.pi*min(1,t**.80*.93+.05))**.62)*(1+.10*math.sin(t*17))*(1.0 if w==0 else 1.05)+.004
                for j in range(NV):
                    s=2*j/(NV-1)-1;p=root+a*ln*t+u*hw*s+n*(.018*math.sin(math.pi*t)-.012*s*s);P.append(p);d=math.hypot((t-.66)/.17,(s-.05)/.42)
                    if kind=='bee': v=abs(s)<.12 or abs(abs(s)-.62)<.13 or i in(3,6,9) or j in(0,NV-1) or i==NU-1;rol.append(2);col.append((.55,.62,.70) if v else (.86,.95,1.02))
                    else:
                        r_=4;c=1.-.10*(j%2)
                        if t>.86 or abs(s)>.90: r_=1;c=.92
                        elif d<.42: r_=2;c=None
                        elif d<.85: r_=5;c=1.05
                        elif d<1.18: r_=1;c=.75
                        elif .30<t<.40: r_=1;c=.85
                        rol.append(r_);col.append((.10,.08,.12) if c is None else (c,c,c))
            P=np.array(P,np.float32);F=[];
            for i in range(NU-1):
                for j in range(NV-1): q=i*NV+j;F+=[(q,q+NV,q+NV+1),(q,q+NV+1,q+1)]
            F=np.array(F,np.int32);N=smooth(P,F);col=np.array(col,np.float32);rol=np.array(rol)
            for f in (1,-1): o.append(((P+N*.0015*f)*np.array([sd,1,1],np.float32),N*f*np.array([sd,1,1],np.float32),col,F if (f>0)==(sd>0) else F[:,::-1],rol,('wing' if w==0 else 'wingb')+('L' if sd>0 else 'R')))
            if kind=='bee':
                for s in (-.98,.98): o.append(tube([(root+a*ln*t+u*(br*math.sin(math.pi*min(1,t**.62*.98+.02))**.75+.004)*s+n*(.018*math.sin(math.pi*t)-.012))*np.array([sd,1,1]) for t in np.linspace(.02,.98,7)],[.0045,.004,.003,.002],'dark',11,5,joint=('wing' if w==0 else 'wingb')+('L' if sd>0 else 'R')))
    return o
def backkey(L=1.):
    c=np.array([0,1.03,-.092]);o=[disc(c,(0,0,-1),.040*L,.014,m=16,role='horn',joint='key'),tube([c,c+np.array([0,0,-.085])*L],[.013*L,.013*L],'horn',4,8,tip=False,joint='key')];b=c+np.array([0,0,-.105])*L
    for sd in (1,-1): o.append(ring_(b+np.array([sd*.040,0,0])*L,(0,0,1),.030*L,.0105*L,'horn',m=16,joint='key'))
    return o
def twigs(L=1.,seed=3):
    # small branches and leaves on the shoulders of the tree folk
    g=np.random.default_rng(seed);o=[]
    for sd in (1,-1):
        for i,(x,y,z,l) in enumerate(((.155,1.205,-.02,.15),(.125,1.215,-.055,.12),(.170,1.180,-.045,.10))):
            r=np.array([x*sd,y,z]);d=np.array([.45*sd,1.,-.25+.2*i]);d/=np.linalg.norm(d);e=r+d*l*L;o.append(tube([r-d*.02,r+d*l*.5*L+np.array([.012*sd,0,0]),e],[.011,.008,.002],'horn',7,5,joint='spine'))
            for k in range(5): q=np.array([g.uniform(-1,1),g.uniform(-.1,1),g.uniform(-1,1)]);q/=np.linalg.norm(q);b=r+d*l*L*(.55+.11*k);o.append(leaf([b,b+q*.030,b+q*.062],.017,'hair',.004,tone=1+g.uniform(-.16,.12),flat=(g.uniform(-1,1),1,g.uniform(-1,1)),n=5,joint='spine',point=.85,root=.3))
    return o
