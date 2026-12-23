# hair2.py: many more heads of hair and beards (for the character maker and the townspeople), out of the same locks
import sys;sys.path.insert(0,'/home/claude/hd/people')
from hair import *
def parted(H,L,side=0.,n=11,end=None,wd=.050,vol=1.,tone=1.,curl=0.,tip=.75,low=6,rows=2,ear=0.,front=1.,push=0.):
    # hair that falls from a line drawn from the brow to the crown: the front of it starts at the hairline, so no scalp shows. side: how many degrees the line stands to one side
    u=H.u;e1=L(0)-1
    for r in range(rows-1,-1,-1):
        v=vol*(1.10 if r==0 else .84)
        for sd in (1,-1):
            m=9 if r==0 else 8
            for i in range(m):      # out of the front part of the line, across the temples
                t=(i+.5*(r%2))/(m-1);e=e1+(82-e1)*t**1.1;b=58+30*t+u(-3,3);sh=side*(1-t*.35);dn=low+10*(1-t)
                q=[('s',sh+sd*1.5,e+(3 if r else 0),.012*v+.012),('s',sh*.55+sd*(16+10*t)*front,min(86,e*.97+4),.050*v),('s',sh*.2+sd*(36+18*t),e*.72+13*(1-t)+6,.062*v),('s',sd*(b*.86+4),e*.40+dn*.45+4,.062*v),('s',sd*(b+4+push),dn-2+ear*.0,.056*v)]
                x,y,z=end(b+4+push,sd,r);p=H.on(sd*(b+4+push),dn-10,.056*v)[0];q+=[('f',*p),('f',x*.62+p[0]*.38,p[1]*.42+y*.58,z*.62+p[2]*.38),('f',x+u(-.012,.012),y+u(-.025,.025),z+u(-.012,.012))]
                H.lock(q,wd*u(.88,1.12),.021,tone=tone*(1+u(-.08,.08))-.06*r,point=tip,root=.55,curl=curl,cphase=u(0,6))
            for i in range(11):      # from the crown, over the sides and the back
                a=70+i*10.6+u(-2.5,2.5)+(5 if r else 0)
                if a>178: continue
                q=[('s',sd*(a*.75)+side*.4,84-5*r,.026*v),('s',sd*a,66,.052*v),('s',sd*a,48,.060*v),('s',sd*a,28,.062*v),('s',sd*a,low+4,.058*v)];x,y,z=end(a,sd,r);p=H.on(sd*a,low-8,.056*v)[0];q+=[('f',*p),('f',x*.62+p[0]*.38,p[1]*.42+y*.58,z*.62+p[2]*.38),('f',x+u(-.012,.012),y+u(-.025,.025),z+u(-.012,.012))]
                H.lock(q,wd*u(.88,1.12),.021,tone=tone*(1+u(-.08,.08))-.06*r,point=tip,root=.55,curl=curl,cphase=u(0,6))
    return H
def fallen(length,wide=.17):
    def end(a,sd,r): f=a/180;a_=min(a,180);k=1 if a_<112 else math.cos((a_-112)/68*math.pi/2)**.8;return (sd*(.095+wide*math.sin(min(a_,112)*RAD))*k,-length+.12*(1-f)+.05*r,((.24 if length>.25 else .20*math.cos(a*RAD)-.05) if a<86 else -.09-.27*math.sin((a-90)*RAD)-(.14*max(0,1-(a-86)/40) if length>.25 else 0)))      # long hair falls before and behind the shoulders, not into them
    return end
def spot(H,az,el,off): return tuple(float(x) for x in H.on(az,el,off)[0])
def wedge(H,K,sd,k=8,lo=-30,hi=82,wd=.050):
    # from the line down the middle of the back, round to the place K at one side
    u=H.u
    for i in range(k):
        t=i/(k-1);e=hi+(lo-hi)*t;kz=math.degrees(math.atan2(K[0]*sd,K[2]-C0[2]));ke=math.degrees(math.asin((K[1]-C0[1])/np.linalg.norm(np.array(K)-C0)));H.lock([('s',sd*178,e,.010),('s',sd*(178-(178-kz)*.34),e*.72+ke*.28,.040),('s',sd*(178-(178-kz)*.68),e*.34+ke*.66,.042),('f',K[0],K[1]+.02,K[2]-.01)],wd,.017,tone=.98+u(-.07,.07),point=.3,root=.6)
def long_parted(S,seed=31,length=.44,side=8.,curl=0.,vol=1.,n=11,wide=.17):
    H=Hair(S,seed,n);parted(H,hairline(33,28,-6,7,-33),side,n,end=fallen(length,wide),vol=vol,curl=curl);return H.out
def waves(S,seed=32): return long_parted(S,seed,.40,16.,.030,1.10,13,.20)
def short_parted(S,seed=33,side=16.,length=.16,vol=1.):
    # to the jaw, parted at the side
    H=Hair(S,seed,10)
    def end(a,sd,r):
        p=H.on(sd*max(a,56),-24,.052)[0];q=H.on(sd*max(a,56),-6,.056)[0];return (float(p[0]*.35+q[0]*.65),length+.02*math.cos(a*RAD)+.025*r-.10*(a>120)*0,float(p[2]*.35+q[2]*.65))
    parted(H,hairline(32,27,-6,7,-33),side,10,end=end,vol=vol,tip=.55);return H.out
def drawn(H,L,K,k=33,wd=.043,o=.030,top=9,tone=1.,point=.35):
    # all of it drawn back to the place K
    u=H.u
    for i in range(k):
        a=-177+354*i/(k-1);f=abs(a);e0=L(f);h=o+.014*(f<50);H.lock(H.comb(a,e0,K,(.003,h,h+.004,.026),at=(0,.22,.62,1.),side=u(-.03,.03)),wd if f<120 else wd*.82,.0150,tone=tone+u(-.07,.07),point=point,root=.62)
    for i in range(top): a=-56+112*i/max(1,top-1);H.lock(H.comb(a,L(abs(a))+17,K,(.028,.050,.050,.030),side=u(-.04,.04)),wd*1.1,.017,tone=tone+.03+u(-.06,.06),point=point,root=.5)
def band(H,c,ax,R=.040,tone=.45,k=6,joint='hair'):
    # a tie round a tail
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);p=np.cross(ax,[0,0,1.]) if abs(ax[2])<.9 else np.cross(ax,[1.,0,0]);p/=np.linalg.norm(p);q=np.cross(ax,p);Q=[np.array(c)+(p*math.cos(t)+q*math.sin(t))*R for t in np.linspace(0,2*math.pi,k+1)];H.lock([('f',*x) for x in Q],.016,.014,tone=tone,point=0.,root=1.,n=k+2,joint=joint)
def tail_(H,P,w=.040,k=11,R=.036,curl=.010,tip=.8,joint='hair',tone=1.):
    # a loose tail of locks along the line P
    u=H.u;P=np.array(P,np.float32);T=P[-1]-P[0];T/=np.linalg.norm(T);A=np.cross(T,[1,0,0]);A/=np.linalg.norm(A);B=np.cross(T,A)
    for i in range(k):
        a=2*math.pi*i/k+u(-.2,.2);r=R*(1 if i%3 else .55);m=len(P);Q=[P[j]+(A*math.cos(a)+B*math.sin(a))*r*(.75+1.15*math.sin(math.pi*min(1,j/(m-1)*.92+.05))) for j in range(m)];Q[-1]=Q[-1]+np.array([u(-.02,.02),u(-.05,.03),u(-.02,.02)]);H.lock([('f',*q) for q in Q],w*u(.85,1.15),w*.55,tone=tone+u(-.08,.08),point=tip,root=.7,curl=curl,cphase=u(0,6),joint=joint)
def over(H,L,offs,phe=168,rows=2,k=17,wd=.054,tone=1.,x1=.80,tail=None,point=.6,conv=.55,h=.021):
    # combed straight back over the top, side by side; offs: how high it stands at the brow, on the top, behind the crown and at the end; tail(x, r): where it goes on to from there
    u=H.u
    for r in range(rows-1,-1,-1):
        m=k if r==0 else k-3
        for i in range(m):
            x0=-x1+2*x1*(i+.5*(r%2)*(m/(m-1)))/(m-1);x0=max(-x1,min(x1,x0));a0=math.asin(max(-1,min(1,x0)));c=math.cos(a0)
            # where this line meets the edge of the hair at the front
            ph=20.
            while ph<100:
                d=np.array([x0,c*math.sin(ph*RAD),c*math.cos(ph*RAD)]);az=abs(math.degrees(math.atan2(d[0],d[2])));el=math.degrees(math.asin(d[1]))
                if el>=L(az): break
                ph+=1.5
            ph+=26*r;q=[];P=[ph,ph+(phe-ph)*.20,ph+(phe-ph)*.50,ph+(phe-ph)*.78,phe]
            for j,(f,o) in enumerate(zip(P,(.004 if r==0 else offs[0]*.7,offs[0],offs[1],offs[2],offs[3]))):
                t=j/4;x=x0*(1-(1-conv)*t**1.6);cc=math.sqrt(max(0,1-x*x));d=np.array([x,cc*math.sin(f*RAD),cc*math.cos(f*RAD)]);q.append(('s',math.degrees(math.atan2(d[0],d[2])),math.degrees(math.asin(d[1])),o*(1-.12*r)*u(.94,1.06)))
            if tail: q+=tail(x0,r)
            H.lock(q,wd*u(.88,1.1),h,tone=tone*(1+u(-.08,.08))-.05*r,point=point,root=.62)
def sidesback(H,L,K,k=7,wd=.046,o=.034,tail=None,tone=.97):
    # from the temples back over the ears to the place K (given for the left)
    u=H.u
    for sd in (1,-1):
        for i in range(k):
            t=i/(k-1);a=60+14*t;e=L(a)+3+(24-12*t)*(1-t);q=H.comb(sd*a,e,(K[0]*sd,K[1],K[2]),(.003,o,o+.006,.030),at=(0,.25,.62,1.),side=.03*sd)
            if tail: q+=tail(sd*.6,0)
            H.lock(q,wd*u(.88,1.1),.016,tone=tone+u(-.07,.07),point=.55,root=.6)
        for i in range(5):
            a=74+17*i;q=H.comb(sd*a,46-3*i,(K[0]*sd,K[1]+.04,K[2]),(.022,o+.006,o+.008,.030),at=(0,.3,.65,1.),side=.02*sd)
            if tail: q+=tail(sd*(.62-.08*i),0)
            H.lock(q,wd*1.15,.017,tone=tone+u(-.07,.07),point=.55,root=.6)
        for i in range(k):
            a=92+i*78/(k-1);e=L(a)+2;q=H.comb(sd*a,e,(K[0]*sd,K[1]+.02,K[2]),(.003,.026,.032,.030),at=(0,.3,.65,1.));
            if tail: q+=tail(sd*.4,1)
            H.lock(q,wd,.016,tone=tone-.03+u(-.07,.07),point=.55,root=.6)
def puff(H,L,vol,size=1.,seed=1,tone=1.,joint='hair'):
    # a head of close curls: a bumpy cloud, dark in its hollows
    rr=np.random.default_rng(seed);n=int(150/size**2);i=np.arange(n)+.5;y=1-1.55*i/n;a=i*2.399963;R=np.sqrt(np.maximum(0,1-y*y));Q=np.stack([np.sin(a)*R,y,np.cos(a)*R],-1)+rr.normal(0,.03,(n,3));Q/=np.linalg.norm(Q,axis=1)[:,None]
    na=max(28,round(58*Hair.SEG));ne=max(12,round(26*Hair.SEG));A=np.linspace(0,360,na+1);rows=[];tn=[]
    for t in np.linspace(0,1,ne):
        lo=np.array([L(min(v,360-v)) for v in A]);el=88+(lo-88)*t**.92;d=np.stack([np.cos(el*RAD)*np.sin(A*RAD),np.sin(el*RAD),np.cos(el*RAD)*np.cos(A*RAD)],-1);D=np.linalg.norm(d[:,None]-Q[None],axis=2);D.sort(1);b=np.clip((D[:,1]-D[:,0])/(.13*size),0,1)**.7;edge=min(1,(1-t)*5.);o=(.010+vol*(.55+.45*b)*(.35+.65*edge)) if t<1 else np.full(len(A),-.004);rows.append(H.on(np.where(A<=180,A,A-360),np.minimum(89.5,el),o));tn.append((.62+.44*b)*(1 if t<.98 else .7))
    V,F=strip(rows);F=face_out(V,F,C0);N=smooth(V,F);H.out.append((V,N,np.repeat((np.concatenate(tn)*tone)[:,None],3,1).astype(np.float32),F,'hair',joint))
def ringson(H,L,vol,k,size,seed=2):
    # a few loose rings on a head of curls
    u=H.u
    for i in range(k):
        y=1-1.35*(i+.5)/k;a=(i*137.5+u(-12,12))%360;e=math.degrees(math.asin(max(-1,min(1,y))));b=min(a,360-a)
        if e<L(b)+5: continue
        c=H.on(a if a<=180 else a-360,min(88,e),vol*.92)[0];d=(c-C0)/np.linalg.norm(c-C0);t=np.cross(d,[.05,1,.02]);t/=np.linalg.norm(t);w=np.cross(d,t);ph=u(0,6.28);R=.030*size;s=1 if u(0,1)>.5 else -1;Q=[c+(t*math.cos(ph+s*j*.95)+w*math.sin(ph+s*j*.95))*R*(1.15-.05*j)+d*(.007*j-.012) for j in range(7)];H.lock([('f',*p) for p in Q],.024*size,.024*size,tone=1.04+u(-.10,.10),point=.5,root=.75,flat=tuple(d),n=max(5,round(9*Hair.SEG)))
def strands(H,k=1):
    if k: H.both([('s',34,31,.012),('s',50,19,.042),('s',62,-7,.036),('s',63,-33,.030),('s',57,-48,.036)],.019,.010,tone=1.08,curl=.012,root=.6)
def ponytail(S,seed=34,high=1,loose=1):
    H=Hair(S,seed,9);L=hairline(32,27,-3,8,-32)
    if high: drawn(H,L,(0,.88,-.40))
    else: over(H,L,(.044,.048,.046,.030),196,2,15,.054,point=.35,conv=.10);sidesback(H,L,(.03,.36,-.42),7)
    c=spot(H,180,38 if high else -28,.040);y0,z0=c[1],c[2];band(H,c,(0,.35,-1) if high else (0,-.6,-.6),.040);P=[c,(0,y0+.02,z0-.085),(0,y0-.10,z0-.185),(.01,y0-.37,z0-.205),(.02,y0-.66,z0-.150)] if high else [c,(0,y0-.07,z0-.045),(.01,y0-.24,z0-.055),(.02,y0-.46,z0-.020),(.02,y0-.66,z0+.03)];tail_(H,P,.044,12 if high else 10);strands(H,loose);return H.out
def lowtail(S,seed=56): return ponytail(S,seed,0,0)
def sideplait(S,seed=57,over_=1):
    # combed back, and one thick plait brought forward over the shoulder
    H=Hair(S,seed,9);L=hairline(32,27,-4,8,-32);over(H,L,(.044,.048,.046,.030),196,2,15,.054,point=.35,conv=.10);sidesback(H,L,(.03,.36,-.42),7);c=spot(H,176,-28,.034)
    braid(H,[c,(.15,.22,-.40),(.30,.05,-.22),(.345,-.03,.02),(.28,-.15,.23),(.22,-.33,.32),(.20,-.50,.32)],.062);strands(H);return H.out
def twinplaits(S,seed=35):
    H=Hair(S,seed,9);L=hairline(33,28,-3,8,-32);u=H.u
    for sd in (1,-1):
        K=(sd*.30,.30,-.16);wedge(H,K,sd,9,-32,80)
        for i in range(8): t=i/7;e=L(0)+(80-L(0))*t;H.lock([('s',sd*1.5,e,.014),('s',sd*(24+14*t),min(84,e*.95+5),.046),('s',sd*(56+24*t),e*.55+10,.046),('s',sd*(88+14*t),8-4*t,.040),('f',K[0]*1.0,K[1]+.03,K[2])],.050,.018,tone=1+u(-.07,.07),point=.3,root=.55)
        for i in range(8): a=82+i*13.5;H.lock([('s',sd*2 if a>150 else sd*a*.6,84,.020),('s',sd*a,58,.044),('s',sd*(a-6),24,.044),('s',sd*(a*.80+14),-4,.040),('f',K[0]*1.0,K[1]+.02,K[2]-.02)],.050,.018,tone=.98+u(-.07,.07),point=.3,root=.55)
        braid(H,[(sd*.30,.335,-.15),(sd*.335,.20,-.10),(sd*.345,.02,-.02),(sd*.300,-.16,.12),(sd*.262,-.38,.17)],.050)
    H.lock([('s',12,34,.010),('s',6,40,.046),('s',-10,30,.046),('s',-22,16,.026)],.016,.009,tone=1.1,root=.5);return H.out
def crownplait(S,seed=36):
    H=Hair(S,seed,9);L=hairline(33,28,-2,8,-31);u=H.u;drawn(H,L,(0,.78,-.42),33,.043,.030,9)
    R=[H.on(a if a<=180 else a-360,(46 if min(a,360-a)<60 else 40-.10*(min(a,360-a)-60)),.060)[0] for a in np.arange(0,361,15.)]
    k=30
    for i in range(k):
        t=i/k*24;j=int(t);p=R[j]*(1-(t-j))+R[(j+1)%24]*(t-j);t2=(i+1.9)/k*24;j2=int(t2)%24;p2=R[j2]*(1-(t2-int(t2)))+R[(j2+1)%24]*(t2-int(t2));O=(p-C0)/np.linalg.norm(p-C0);s=1 if i%2 else -1;up=np.array([0,1,0])-O*O[1];up/=np.linalg.norm(up);H.lock([('f',*(p+up*s*.030)),('f',*((p+p2)/2+O*.020+up*s*.012)),('f',*(p2-up*s*.022))],.040,.030,tone=1.02+u(-.08,.08),point=.35,root=.55,flat=tuple(O),n=6)
    strands(H);return H.out
def twinbuns(S,seed=37):
    H=Hair(S,seed,9);L=hairline(32,27,-3,8,-32);u=H.u
    for sd in (1,-1):
        K=(sd*.215,.985,-.10);wedge(H,K,sd,9,-30,78,.054)
        for i in range(17):
            a=2+i*10.8;e=L(a);H.lock([('s',sd*a,e,.003)]+H.comb(sd*a,e,K,(.024,.036,.040,.026),at=(.12,.40,.75,1.))[0:],.046,.0155,tone=1+u(-.07,.07),point=.3,root=.6)
        for i in range(5): H.lock([('s',sd*1.5,L(0)+3+i*11,.012),('s',sd*10,L(0)+10+i*10,.034),('f',K[0]*.93,K[1]-.02,K[2])],.046,.0155,tone=1+u(-.07,.07),point=.3,root=.6)
        for i in range(9):
            a=i*40*RAD;R=.078;c=np.array([sd*.235,1.045,-.115]);ax=np.array([sd*.45,.88,-.05]);ax/=np.linalg.norm(ax);p=np.cross(ax,[0,0,1.]);p/=np.linalg.norm(p);q=np.cross(ax,p);Q=[c+(p*math.cos(a+t)+q*math.sin(a+t))*R*(1.08-.22*k)+ax*(-.018+.052*math.sin(k*1.7)) for k,t in enumerate((0,.7,1.4,2.1))];H.lock([('f',*x) for x in Q],.040,.030,tone=1+u(-.10,.10),point=.5,flat=tuple(ax))
    strands(H);H.lock([('s',10,33,.010),('s',4,38,.044),('s',-12,28,.044),('s',-24,14,.024)],.016,.009,tone=1.1,root=.5);return H.out
def ridge(S,seed=38,high=1.):
    # the sides shorn, a standing crest from the brow to the nape
    H=Hair(S,seed,8);u=H.u
    for r in range(3):
        for i in range(17):
            t=i/16;el=34+t*150;az=0 if el<=90 else 180;e=el if el<=90 else 180-el;x=(r-1)*.040;p=H.on(az,e,.004)[0]+np.array([x,0,0]);d=(p-C0)/np.linalg.norm(p-C0);b=np.array([0,-d[2],d[1]])*(-1);L=(.16+.09*math.sin(math.pi*min(1,t*1.15)))*high*u(.85,1.1)*(1 if r==1 else .80);H.lock([('f',*(p-d*.02)),('f',*(p+d*L*.40+np.array([x*.3,0,0]))),('f',*(p+d*L*.80+b*(-.05))),('f',*(p+d*L*1.04+b*(-.11)+np.array([u(-.02,.02),0,0])))],.052,.026,tone=1+u(-.09,.09),point=.85,root=.7,flat=(1,0,0) if r==1 else (float(np.sign(x)),0,0),n=7)
    return H.out
def mop(S,seed=39,fringe_=1.,vol=1.,length=0.):
    # thick and careless, over the ears and into the eyes
    H=Hair(S,seed,7);u=H.u;L=hairline(31,27,-8,4,-33)
    for r,(el,k,dn,o) in enumerate(((8,20,32,.036),(30,22,36,.050),(52,16,40,.064),(72,10,40,.074),(86,5,34,.078))):
        for i in range(k):
            a=360*(i+.5*(r%2))/k+u(-5,5);a=a if a<=180 else a-360;f=abs(a);e=max(el,L(f)+6) if f<70 else el
            if el<20 and f<66: continue
            d=dn+length*60*(f>60)
            if f<70: d=min(d,e-(17-6*fringe_))
            tw=u(-12,12)+(10 if a>0 else -10)*(f<60);H.lock([('s',a,min(89,e+12),.016),('s',a+tw*.3,min(88,e+3),(o+.014)*vol),('s',a+tw*.7,e-d*.5,(o+.012)*vol),('s',a+tw,e-d+u(-5,5),o*.60+u(0,.018))],.068*u(.88,1.12),.026,tone=1+u(-.10,.10)-.025*(4-r),point=.80,root=.6)
    return H.out
def longback(S,seed=40,length=.36,vol=1.):
    # combed straight back, and long behind
    H=Hair(S,seed,11);u=H.u;L=hairline(32,27,-6,7,-33);end=fallen(length,.10)
    def tail(x,r):
        a=180-abs(x)*62;sd=1 if x>=0 else -1;X,Y,Z=end(a,sd,r);p=H.on(sd*a,-12,.050)[0];return [('f',*p),('f',X*.6+p[0]*.4,p[1]*.45+Y*.55,Z*.6+p[2]*.4),('f',X+u(-.012,.012),Y+u(-.03,.03),Z)]
    over(H,L,(.050*vol,.056*vol,.054*vol,.050*vol),166,2,17,tail=tail,point=.7,conv=.72);sidesback(H,L,(.24,.36,-.40),7,tail=tail);return H.out
def pixie(S,seed=41):
    # short, soft, swept across the brow
    H=Hair(S,seed,8);u=H.u;L=hairline(33,28,-14,4,-34)
    for r,(e0,k,o) in enumerate(((-14,15,.016),(6,17,.026),(26,17,.034))):
        for i in range(k):
            a=62+236*(i+.5*(r%2))/(k-1)+u(-3,3);b=min(a,360-a);s1=1 if a<180 else -1;aa=a if a<=180 else a-360
            if e0<L(b)-2: continue
            H.lock([('s',aa-6*s1,e0+19,.012),('s',aa-1*s1,e0+8,.018+o),('s',aa+4*s1,e0-4,.016+o),('s',aa+9*s1+u(-4,4),e0-17+u(-3,3),.010)],.052*u(.85,1.1),.018,tone=.97+u(-.08,.08)+.02*r,point=.85,root=.6)
    for i in range(13): a=360*i/13;aa=a if a<=180 else a-360;H.lock([('s',aa*.2,88,.034),('s',aa,74,.050),('s',aa+6,54,.050),('s',aa+12,34,.026)],.066,.022,tone=.99+u(-.07,.07),point=.75,root=.7)
    for r,(e0,k,o) in enumerate(((78,7,.046),(60,10,.050),(L(0)+12,9,.050))):
        for i in range(k): a=62-118*(i+.5*(r%2))/(k-1);H.lock([('s',a+6,min(86,e0+4),.020),('s',a-8,e0-2,o+.012),('s',a-24,e0-(12 if r==2 else 10),o+.010),('s',a-42+u(-4,4),e0-(27 if r==2 else 22)+u(-3,3),.014)],.056*u(.85,1.1),.021,tone=1.01+u(-.08,.08),point=.85,root=.6)
    return H.out
def bowl(S,seed=42):
    H=Hair(S,seed,8);u=H.u
    for r,(v,k) in enumerate(((.86,26),(1.05,24))):
        for i in range(k):
            a=360*(i+.5*r)/k+u(-2,2);a=a if a<=180 else a-360;f=abs(a);e=10 if f<62 else 2-(f-62)*.10;H.lock([('s',a*.9,87-3*r,.030),('s',a,66,.052*v),('s',a,42,.062*v),('s',a,e+12,.060*v),('s',a,e+u(-1.5,1.5),.040*v)],.056,.021,tone=.97+.05*r+u(-.06,.06),point=.22,root=.5)
    return H.out
def ropes(S,seed=43,length=.36,tied=0):
    # long ropes of hair
    H=Hair(S,seed,8);u=H.u;L=hairline(32,27,-4,8,-32)
    for r in range(4):
        m=(23,19,15,11)[r]
        for i in range(m):
            a=-176+352*(i+.5*(r%2))/(m-1+.5*(r%2));f=abs(a);e=(L(f)+3,30,54,76)[r];sd=1 if a>=0 else -1
            if f<64: b=80+f*.35;q=[('s',a,max(e,L(f)+3+r*13),.004),('s',sd*(f*.8+16),min(84,max(e,L(f)+3+r*13)+15),.046+.010*r),('s',sd*(f*.5+44),38+6*r,.064+.010*r),('s',sd*(b*.8+12),18,.068+.008*r),('s',sd*b,-4,.060+.006*r)]
            else: b=min(178,f*1.02);q=[('s',a,e,.004),('s',sd*b,e-3,.036+.010*r),('s',sd*b,e*.55,.058+.012*r),('s',sd*b,2,.060+.010*r)]
            x,y,z=fallen(length*u(.72,1.12),.17)(b,sd,r*.3);p=H.on(sd*b,-16,.060+.006*r)[0];q+=[('f',*p),('f',x*.6+p[0]*.4,p[1]*.45+y*.55,z*.6+p[2]*.4),('f',x+u(-.02,.02),y,z+u(-.02,.02))];H.lock(q,.030*u(.9,1.12),.026,tone=1+u(-.13,.13),point=.25,root=.9,streak=.16)
    return H.out
def sideshave(S,seed=44):
    # shorn on one side, long over the other
    H=Hair(S,seed,11);u=H.u;end=fallen(.30,.17)
    for r in (1,0):
        for i in range(15):
            t=i/14;e=33+t*49;v=1.12-.2*r;b=46+t*60;q=[('s',-34+10*t,e+2*r,.012),('s',-10+8*t,min(86,e+9),.058*v),('s',22+18*t,e*.80+13,.068*v),('s',b*.92,e*.42+10,.066*v),('s',b+4,2+8*(1-t),.058*v)];x,y,z=end(b+4,1,r);p=H.on(b+4,-8,.056*v)[0];q+=[('f',*p),('f',x*.62+p[0]*.38,p[1]*.42+y*.58,z*.62+p[2]*.38),('f',x+u(-.012,.012),y+u(-.025,.025),z)];H.lock(q,.052*u(.88,1.12),.021,tone=1+u(-.08,.08)-.05*r,point=.75,root=.55,curl=.012,cphase=u(0,6))
        for i in range(9):
            a=104+i*11;q=[('s',a*.7,84,.026),('s',a,62,.054),('s',a,36,.060),('s',a,8,.056)];x,y,z=end(min(a,178),1 if a<180 else -1,r);p=H.on(a if a<=180 else a-360,-8,.054)[0];q+=[('f',*p),('f',x*.62+p[0]*.38,p[1]*.42+y*.58,z*.62+p[2]*.38),('f',x,y+u(-.025,.025),z)];H.lock(q,.050,.021,tone=.97+u(-.08,.08),point=.75,root=.55)
    return H.out
def warbraid(S,seed=45):
    # the sides shorn; the middle drawn back into one long plait
    H=Hair(S,seed,9);u=H.u;K=(0,.62,-.46)
    for i in range(11): a=-46+92*i/10;H.lock(H.comb(a,32+6*(abs(a)>38),K,(.004,.044,.048,.030),at=(0,.25,.66,1.),side=-a*.0016),.046,.018,tone=1+u(-.08,.08),point=.3,root=.6)
    for i in range(7): a=-34+68*i/6;H.lock(H.comb(a,52,K,(.030,.058,.054,.032),side=-a*.0016),.048,.018,tone=1.03+u(-.07,.07),point=.3,root=.5)
    c=spot(H,180,4,.030);z0=c[2];braid(H,[c,(0,.46,z0-.040),(0,.22,z0-.030),(.01,-.06,z0+.02),(.02,-.34,z0+.06)],.060);band(H,(.02,-.33,z0+.06),(0,-1,.1),.026,.45)
    for sd in (1,-1): braid(H,[(sd*.225,.80,.10),(sd*.265,.74,-.10),(sd*.21,.66,-.32),(sd*.06,.60,-.45)],.026)
    return H.out
def afro(S,seed=46): H=Hair(S,seed,7);puff(H,hairline(34,30,4,12,-30),.185,1.15,seed);return H.out
def curlshort(S,seed=47): H=Hair(S,seed,7);L=hairline(33,29,-2,8,-32);puff(H,L,.060,.80,seed);return H.out
def curlrings(S,seed=54): H=Hair(S,seed,9);L=hairline(33,29,-6,4,-34);puff(H,L,.090,.95,seed,.92);ringson(H,L,.090,105,1.12);return H.out
def curllong(S,seed=55):
    H=Hair(S,seed,12);u=H.u;L=hairline(33,29,-6,4,-34);puff(H,L,.085,1.0,seed,.95)
    for r in range(2):
        for i in range(17):
            a=70+220*(i+.5*r)/16;aa=a if a<=180 else a-360;p=H.on(aa,2-6*r,.070)[0];x,z=p[0],p[2];Le=(.42 if r else .34)*u(.85,1.1);Q=[p+np.array([math.cos(t*10+i*2)*.030-math.cos(i*2)*.030+x*.10*t,-Le*t,math.sin(t*10+i*2)*.030-math.sin(i*2)*.030]) for t in np.linspace(0,1,12)];H.lock([('f',*q) for q in Q],.042,.030,tone=1+u(-.11,.11),point=.45,root=.7)
    ringson(H,L,.085,60,1.15);return H.out
def quiff(S,seed=48):
    H=Hair(S,seed,8);u=H.u;L=hairline(31,27,-8,6,-33)
    for r,(e,w,o) in enumerate(((34,.050,.022),(17,.048,.018),(0,.046,.016),(-17,.040,.012))):
        for i in range(15):
            a=70+220*(i+.5*(r%2))/14+u(-4,4);b=min(a,360-a);s1=1 if a<180 else -1;aa=a if a<=180 else a-360
            if e<L(b)-2: continue
            H.lock([('s',aa-8*s1,e+18,.010),('s',aa-1*s1,e+7,.020+o),('s',aa+7*s1,e-5,.016+o),('s',aa+14*s1,e-18,.008)],w*1.1,.016,tone=.94+u(-.07,.07),point=.8,root=.6)
    over(H,L,(.150,.100,.052,.016),142,3,11,.058,1.02,.62,point=.75,conv=.8,h=.026);return H.out
def halfup(S,seed=49):
    H=Hair(S,seed,11);u=H.u;L=hairline(33,28,-6,7,-33);end=fallen(.38,.16);K=(0,.80,-.42)
    for sd in (1,-1):
        for r in (1,0):
            for i in range(11):
                a=70+i*10.6+(5 if r else 0)
                if a>178: continue
                q=[('s',sd*a,46,.034),('s',sd*a,30,.050),('s',sd*a,10,.052)];x,y,z=end(a,sd,r);p=H.on(sd*a,-6,.054)[0];q+=[('f',*p),('f',x*.62+p[0]*.38,p[1]*.42+y*.58,z*.62+p[2]*.38),('f',x+u(-.012,.012),y+u(-.025,.025),z)];H.lock(q,.052*u(.88,1.12),.021,tone=.97+u(-.08,.08)-.05*r,point=.75,root=.7,curl=.014,cphase=u(0,6))
    for i in range(23): a=-99+198*i/22;H.lock(H.comb(a,L(abs(a)) if abs(a)<72 else 26,K,(.006,.040,.046,.028),at=(0,.22,.62,1.),side=u(-.03,.03)),.044,.016,tone=1+u(-.07,.07),point=.35,root=.6)
    for i in range(7): a=-46+92*i/6;H.lock(H.comb(a,L(abs(a))+18,K,(.028,.052,.052,.030)),.050,.017,tone=1.04+u(-.06,.06),point=.35,root=.5)
    c=spot(H,180,28,.040);y0,z0=c[1],c[2];band(H,c,(0,-.5,-1),.030);tail_(H,[c,(0,y0-.06,z0-.080),(0,y0-.24,z0-.110),(0,y0-.44,z0-.090)],.036,7,.026);strands(H);return H.out
def lowbun(S,seed=50):
    H=Hair(S,seed,9);u=H.u;L=hairline(33,28,-6,6,-32)
    for sd in (1,-1):
        for i in range(8): t=i/7;e=L(0)+(80-L(0))*t;H.lock([('s',sd*1.5,e,.012),('s',sd*(26+14*t),min(84,e*.93+4),.044),('s',sd*(62+24*t),e*.50+10,.046),('s',sd*(108+18*t),2,.040),('f',sd*.03,.36,-.44)],.052,.018,tone=1+u(-.07,.07),point=.3,root=.55)
        for i in range(8): a=84+i*13;H.lock([('s',sd*a*.6,84,.020),('s',sd*a,58,.044),('s',sd*(a+2),24,.044),('s',sd*(a*.7+50),-2,.040),('f',sd*.02,.36,-.445)],.052,.018,tone=.98+u(-.07,.07),point=.3,root=.55)
    for i in range(10):
        a=i*36*RAD;R=.105;c=np.array([0,.345,-.475]);q=[c+np.array([math.cos(a+t)*R*(1.10-.25*k),math.sin(a+t)*R*(.88-.2*k),-.022-.056*math.sin(k*1.9)]) for k,t in enumerate((0,.7,1.4,2.1))];H.lock([('f',*p) for p in q],.046,.032,tone=1+u(-.10,.10),point=.5,flat=(0,.1,-1))
    strands(H);return H.out
def ringlets(S,seed=51):
    H=Hair(S,seed,18);u=H.u;L=hairline(33,28,-3,8,-32);h=Hair(S,seed,9);h.out=H.out;h.r=H.r;drawn(h,L,(0,.86,-.38),33,.043,.030,9)
    for i in range(15):
        a=74+212*i/14;b=min(a,360-a);sd=1 if a<=180 else -1;p=H.on(a if a<=180 else a-360,16,.058)[0];x,z=p[0]*1.04,p[2]*1.02;Le=.44*u(.85,1.1);Q=[p+np.array([math.cos(t*13+i)*.026-math.cos(i)*.026,-Le*t,math.sin(t*13+i)*.026-math.sin(i)*.026]) for t in np.linspace(0,1,17)];H.lock([('f',*q) for q in Q],.032,.022,tone=1+u(-.10,.10),point=.35,root=.6,n=max(9,round(20*Hair.SEG)))
    return H.out
def tuft(S,seed=52):
    # what a bald man keeps: a little at the back and one brave lock
    H=Hair(S,seed,7);u=H.u
    for i in range(3): H.lock([('s',-10+10*i,62,.004),('s',-14+12*i,74,.040),('f',-.03+.03*i,1.06,-.12),('f',.02+.04*i,1.075,-.24)],.022,.010,tone=1.05,point=.85,root=.6)
    for r in range(2):
        for i in range(13): a=92+176*(i+.5*r)/12;aa=a if a<=180 else a-360;s1=1 if a<180 else -1;H.lock([('s',aa-3*s1,10-17*r,.002),('s',aa,2-17*r,.022),('s',aa+4*s1,-10-17*r,.022),('s',aa+7*s1,-20-14*r,.010)],.044,.015,tone=.97+u(-.08,.08),point=.7,root=.55)
    return H.out
def spiky(S,seed=53):
    H=Hair(S,seed,7);u=H.u;L=hairline(31,27,-6,6,-33)
    for r,(el,k,l) in enumerate(((-14,13,.045),(4,19,.07),(24,19,.12),(45,15,.17),(65,9,.20),(84,4,.20))):
        for i in range(k):
            a=360*(i+.5*(r%2))/k+u(-7,7);b=min(a,360-a);aa=a if a<=180 else a-360;e=max(el,L(b)+3) if b<75 else el
            if el<L(b)-3 and b>=75: continue
            p=H.on(aa,min(88,e),.002)[0];d=(p-C0)/np.linalg.norm(p-C0);up=np.array([u(-.25,.25),.55-(.5 if r==0 else 0),u(-.15,.35) if b<70 else -.25]);t=d+up*.8;t/=np.linalg.norm(t);H.lock([('f',*(p-d*.015)),('f',*(p+d*l*.42+t*l*.05)),('f',*(p+d*l*.5+t*l*.45)),('f',*(p+d*l*.55+t*l*1.0))],.056*u(.85,1.1),.030,tone=1+u(-.10,.10),point=.95,root=.75,n=6)
    return H.out
# ---------- beards ----------
def goatee(S,seed=61):
    H=Hair(S,seed,7);u=H.u;mw,my,mz,lp=S.mouth
    for r in range(3):
        for i in range(7-r):
            x=(-.052+.104*i/(6-r))*(1-.18*r);y0=my-.052-.028*r;p=front(S,[abs(x)],[y0])[0];p=np.array([x,y0,p[2]]);H.lock([('f',*(p+np.array([0,.006,-.004]))),('f',*(p+np.array([0,-.030,.022]))),('f',x*.72,y0-.090,p[2]+.012),('f',x*.30+u(-.006,.006),y0-.150-.02*r,p[2]-.012)],.024,.016,tone=1+u(-.09,.09)-.04*(2-r),point=.85,root=.6,flat=(x*2,0,1),joint='beard')
    tache(H,S,.95,1.35);return H.out
def forked(S,seed=62):
    o=beard(S,seed,7,.12,.9,1.1,.034,.35);H=Hair(S,seed+1,8);u=H.u
    for sd in (1,-1): tail_(H,[(sd*.045,.055,.235),(sd*.075,-.04,.260),(sd*.100,-.15,.245),(sd*.120,-.27,.215)],.030,6,.022,.006,.85,'beard')
    return o+H.out
def plaitbeard(S,seed=63):
    o=beard(S,seed,7,.10,1.,1.25,.034,.45);H=Hair(S,seed+1,8);braid(H,[(0,.055,.265),(0,-.05,.285),(0,-.19,.270),(0,-.35,.240)],.052,joint='beard');band(H,(0,-.325,.243),(0,-1,-.1),.026,.45,joint='beard')
    for sd in (1,-1): braid(H,[(sd*.105,.075,.215),(sd*.120,-.03,.225),(sd*.125,-.15,.205),(sd*.12,-.25,.185)],.028,joint='beard')
    return o+H.out
def chops(S,seed=64):
    # great side whiskers that leave the chin bare
    H=Hair(S,seed,7);u=H.u
    for sd in (1,-1):
        for r in range(3):
            for i in range(7):
                a=88-7.4*i-2*r;e=(20,10,-1)[r]-6.2*i-.4*i*i*.5;d=np.array([math.cos(e*RAD)*math.sin(a*RAD),math.sin(e*RAD),math.cos(e*RAD)*math.cos(a*RAD)]);P=H.on(sd*a,-22-5.0*i+(9,3,-3)[r],.004)[0];Q=H.on(sd*(a-5),-30-5.0*i+(9,3,-3)[r],.030)[0];T=H.on(sd*(a-9),-41-4.6*i+(9,3,-3)[r],.030)[0]
                H.lock([('f',*P),('f',*Q),('f',*T),('f',*(T+np.array([-.012*sd,-.045,.010])))],.034,.017,tone=1+u(-.09,.09)-.03*(2-r),point=.85,root=.6,joint='beard')
    tache(H,S,1.05,.9);return H.out
def handlebar(S,seed=65):
    H=Hair(S,seed,9);mw,my,mz,lp=S.mouth;ty=S.nose[0]
    for sd in (1,-1):
        for k,(dy,w) in enumerate(((.004,.022),(-.007,.018),(.013,.015))):
            P=[front(S,[x],[y])[0] for x,y in ((.005,ty-.050+dy),(.045,ty-.064+dy),(.095,my+.012+dy))];P=[p+np.array([0,0,o],np.float32) for p,o in zip(P,(.006,.024,.022))]+[np.array([.142,my+.018+dy*.5,P[2][2]-.004]),np.array([.168,my+.062+dy*.3,P[2][2]-.012])];H.lock([('f',sd*p[0],p[1],p[2]) for p in P],w*1.1,.014,tone=1.02+.05*k,flat=(sd*.35,0,1),root=.55,point=.95,joint='beard')
    return H.out
def walrus(S,seed=66): H=Hair(S,seed,8);tache(H,S,1.75,2.1);return H.out
def wizard(S,seed=67): return beard(S,seed,9,.52,1.05,1.35,.036,.62,.020)
def strap(S,seed=68):
    # a narrow line along the jaw
    H=Hair(S,seed,6);u=H.u
    for r in range(2):
        for i in range(25):
            a=-88+176*(i+.5*r)/24;f=abs(a);el=float(np.interp(f,[0,25,50,75,90],[-33,-31,-22,-3,12]))-6*r;P=[None]*4
            d=np.array([math.cos(el*RAD)*math.sin(a*RAD),math.sin(el*RAD),math.cos(el*RAD)*math.cos(a*RAD)],np.float32);t=.5
            for _ in range(26): D,_n=S.at((C1+d*t)[None].astype(np.float32),False);t-=float(np.clip(D[0]-.003,-.05,.06))*.9
            p=C1+d*t;H.lock([('f',*p),('f',*(p+d*.020+np.array([0,-.014,0]))),('f',*(p+d*.018+np.array([0,-.038,0]))),('f',*(p+d*.004+np.array([0,-.056,0])))],.026,.012,tone=1+u(-.09,.09)-.04*(1-r),point=.8,root=.6,joint='beard')
    return H.out
