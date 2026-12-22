from a_helms import *
CP=lambda id_,v=.55,extra=():HM(id_,HT(v)+list(extra))
def fringe(m,L,cols,w,length,hang=None,wob=.3,seed=1):          # short hanging strips from a run of (place, out)
    r=random.Random(seed)
    for i,(p,o) in enumerate(L):l=length*r.uniform(.8,1.2);ribbon(m,[p,p+o*.010+V3(0,-l*.5,0),p+o*.014+V3(r.uniform(-1,1)*wob*.02,-l,0)],w,cols[i%len(cols)],t=.002)
def furring(m,v,d,L,cols,n=30,seed=3,dn=-1,out=.6,rows=1):
    for k in range(rows):furband(m,[(K_(t,(v(t) if callable(v) else v)+.02*k,d),V3(math.sin(t),0,math.cos(t)),V3(0,dn,0)) for t in[TAU*(i+.5*k)/n for i in range(n)]],L,cols,out,seed+k,w=1.25)
def earflaps(m,p,fr=None,cols=None,a0=.95,a1=2.05,v0=.62,v1=.16,d=.018):
    for q in(1,-1):
        R=[[K_(q*lerp(a0+x0,a1-x1,u),v,d+.010*math.sin(pi*u)) for u in[i/6 for i in range(7)]] for v,x0,x1 in((v0,0,0),(.48,.03,.03),(.32,.10,.10),(v1,.32,.32))];m.loft(R,p,caps=False,closed=False,orient='K',angle=50);m.loft([[HC+(c-HC)*.96 for c in r] for r in R],p,caps=False,closed=False,orient='-K')
        if fr:E=[r[0] for r in R]+R[-1][1:]+[r[-1] for r in R[::-1][1:]];furband(m,[(c,(c-HC).normalized(),V3((c.x-K_(q*1.5,.5).x)*2,-.5,(c.z)*2).normalized()) for c in E],fr,cols,.6,7,w=1.1)
def a_coif_chain():
    m=HM('a_coif_chain');a,b=0x5e6872,0x8c98a4;lw=lambda t:lerp(.60,.10,sstep(.66,.90,abs(wr(t))));N=40
    for i in range(9):          # rows of links from the crown down
        v1=lerp(.99,.14,i/9);v0=v1-.125;A=[t for t in[TAU*(j/2+.0)/ (N/2) for j in range(N)]];R=[[],[],[]]
        for j,t in enumerate(A):
            l=lw(t);lo=1 if (j+i)%2 else .62
            for q,(vv,dd) in enumerate(((v1+.006,.014),((v1+v0)/2,.021),(v1-(v1-v0)*lo,.022))):R[q].append(K_(t,max(l,min(.995,vv)),dd if vv>l else .012))
        m.loft(R,mailp(a,b),caps=False,orient='K',angle=24)
    capd(m,lw,.010,hexc(a),n=30);rim(m,lw,.020,.0070,tone(0x6a4228));hband(m,.655,.026,.022,tone(0x6a4228));gem(m,onK(0,.655,.028),.012,0x2a5aa8,0x9ad0ff)
    for r in range(3):R=[[V3(math.sin(t)*rr,y-(.028 if (j+r)%2 and k==2 else 0),math.cos(t)*rr-.004) for j,t in enumerate([TAU*i/36 for i in range(36)])] for k,(rr,y) in enumerate(((.196+.018*r,1.245-.046*r),(.206+.018*r,1.215-.046*r),(.214+.018*r,1.195-.046*r)))];m.loft(R,mailp(a,b),caps=False,orient='T',angle=24,hang=lambda co:(2,'head','spine',.35+.4*sstep(1.20,1.08,co.y),0))
    return m.finish()
def a_cap_scale():
    m=HM('a_cap_scale');br=met(0xc88a3a);sc=lambda co,n,t:np.minimum(1,(srgb(0xb8763a) if t%3==0 else srgb(0x8f9aa6) if t%3==1 else srgb(0x737e8a))*lerp(.76,1.18,sstep(-.6,.8,n.y*.5+n.z*.4+n.x*.2)));lw=lambda t:lerp(.63,.44,sstep(.9,1.5,abs(wr(t))));capd(m,lw,lambda t,v:.016,tone(0x5a3a28),n=32)
    for i in range(5):
        v1=lerp(.96,.68,i/4);v0=v1-.10;n=11 if i<1 else 15 if i<2 else 18;R=[[],[],[]]
        for j in range(2*n):t=TAU*(j/2+.5*(i%2))/n;lo=1 if j%2 else .55;[R[q].append(K_(t,vv,dd)) for q,(vv,dd) in enumerate(((v1+.010,.018),((v1+v0)/2,.028),(v1-(v1-v0)*lo,.031)))]
        m.loft(R,lambda co,nn,t,i=i:sc(co,nn,t//2+i),caps=False,orient='K',angle=26)
    hband(m,lambda t:lerp(.632,.60,sstep(.9,1.5,abs(wr(t)))),.034,.026,br);m.lathe([(.034,-.006),(.036,.004),(.022,.014),(.010,.030),(0,.046)],10,br,M=Matrix.Translation(K_(0,1,.024)),angle=30);cheeks(m,tone(0x5a3a28),br);rivs(m,[(q*1.0,v) for q in(1,-1) for v in(.46,.36,.27)],.030,.0070,br);return m.finish()
def a_cap_frost():
    m=HM('a_cap_frost',HT(.58));hd=tone(0x7a5a40);capd(m,lambda t:.61,lambda t,v:.026+.012*sstep(.8,1,v),hd,n=30);earflaps(m,hd);furring(m,.640,.036,.095,FUR,n=30,rows=2,out=.55);[m.tube([K_(t,lerp(.68,.97,u),.034) for u in[i/5 for i in range(6)]],.0048,5,hexc(0xe8dcc4)) for t in(.0,pi/3,2*pi/3,pi,4*pi/3,5*pi/3)]
    ball(m,.036,hexc(0xf4efe4),M=Matrix.Translation(K_(0,1,.050)),seg=9,rows=6);slab(m,crv([(-.034,-.016),(.034,-.016),(.040,.010),(0,.024),(-.040,.010)],3,True),0,.010,bone,M=onK(0,.70,.045),bevel=.003);[m.tube([K_(q*1.45,.17,.024),K_(q*1.45,.17,.030)+V3(0,-.06,0),K_(q*1.45,.17,.030)+V3(-q*.02,-.12,.01)],.0060,5,tone(0x5a3a24)) for q in(1,-1)];return m.finish()
def a_cap_plains():
    m=HM('a_cap_plains',HT(.58));p=met(0x9aa4ae,.74,1.16);go=met(0xe8b848);rd=cloth(0xb03a2a);FB=(0x5a4030,0x6e4e38,0x8a6448);n=30
    R=[[K_(TAU*j/n,.635,.022) for j in range(n)],[K_(TAU*j/n,.74,.026) for j in range(n)],[K_(TAU*j/n,.84,.030) for j in range(n)],[K_(TAU*j/n,.92,.044) for j in range(n)],[K_(0,1,.0)+V3(.045*math.sin(TAU*j/n),.075,.045*math.cos(TAU*j/n)) for j in range(n)],[K_(0,1,.0)+V3(.014*math.sin(TAU*j/n),.130,.014*math.cos(TAU*j/n)) for j in range(n)],[K_(0,1,.0)+V3(.010*math.sin(TAU*j/n),.165,.010*math.cos(TAU*j/n)) for j in range(n)]];m.loft(R,p,caps=True,angle=40)
    [m.tube([r[j]+(r[j]-HC).normalized()*.002 for r in R[:5]],.0050,5,go) for j in range(0,n,5)];hband(m,.662,.036,.030,go);furring(m,.645,.030,.060,FB,n=30,rows=2,out=.6);T0=K_(0,1,0)+V3(0,.165,0);ball(m,.017,go,M=Matrix.Translation(T0),seg=9,rows=6);plume(m,T0,.30,(0x8a1f1a,0xb03a2a,0xc84a34),n=9,w=.017,rise=.05);earflaps(m,rd,None,v1=.18);[rivs(m,[(q*1.5,v)],.032,.0085,go) for q in(1,-1) for v in(.50,.38,.27)];return m.finish()
def cattle(m,p,band,v=.665,w=.145,up=.075,d=.018,edge=None,h=.19,dent=.055,n=36):          # a riding hat: creased crown, brim rolled at the sides
    C=[]
    for y,k in((0,1.0),(.05,.99),(.10,.955),(.145,.90),(.172,.78),(.166,.50),(.150,.16),(.148,.01)):C.append([V3(math.sin(a)*Rk(a,v)*math.sin(v*pi)*1.0*k*(1+d/.26),HC.y-math.cos(v*pi)*Rk(a,v)+y*h/.172-dent*(1-min(1,abs(math.sin(a))*3.0))*sstep(.10,.17,y+.02*(k<.7))*(1 if y>.12 else 0)-.022*gau(a if a<pi else a-TAU,0,.6)*sstep(.08,.17,y),math.cos(a)*Rk(a,v)*math.sin(v*pi)*k*(1+d/.26)*1.03) for a in[TAU*j/n for j in range(n)]])
    m.loft(C,p,caps=True,angle=50);brim(m,v,d-.004,lambda a:w*(1+.16*abs(math.cos(a))**2),p,droop=.024,up=up,edge=edge,er=.0050);R=[[c+(V3(c.x,0,c.z).normalized())*.005+V3(0,dy,0) for c in C[0]] for dy in(.004,.040)];m.loft([R[0],[q+V3(q.x,0,q.z).normalized()*.004 for q in R[0]],[q+V3(q.x,0,q.z).normalized()*.004-V3(q.x,0,q.z)*.010 for q in R[1]],R[1]],band,caps=False,angle=30,orient='T')
    return C
def a_cap_canyon():
    m=CP('a_cap_canyon',.56);p=tone(0x7a5634,nz=.06);st=met(0x9aa0a2,.7,1.2);cattle(m,p,st,edge=tone(0x5a3c22));[m.lathe([(.017,-.002),(.018,.004),(.012,.008),(0,.009)],10,met(0xd0a050),M=onK(TAU*k/10,.715,.034)@RX(pi/2),angle=30) for k in range(10)];m.tube([K_(q,.70,.030) if 0 else K_(lerp(-1.4,1.4,i/14),lerp(.10,.60,abs(lerp(-1,1,i/14))**2.0),.006) for i,q in enumerate([0]*15)],.0050,5,tone(0x4a2e1c));ball(m,.013,met(0xd0a050),M=Matrix.Translation(K_(0,.10,.012)),seg=7,rows=5);return m.finish()
def a_cap_isles():
    m=CP('a_cap_isles',.55);wv=grain(0x9a7a48,0xc8a464,60);rp=grain(0xb89a60,0xd8c08a,300);capd(m,lambda t:.645,lambda t,v:.020,wv,n=30);[m.tube([K_(TAU*j/30,v,.024) for j in range(31)],.0068,6,rp,caps=False) for v in(.655,.72,.79,.86)]
    def shell(M,s,pp):
        A=[lerp(-1.15,1.15,i/10) for i in range(11)];m.loft([[M@V3(s*u*math.sin(a),s*u*math.cos(a),s*.30*math.sin(pi*min(1,.15+u*.8))+(s*.045 if j%2 else 0)) for j,a in enumerate(A)] for u in(.10,.4,.75,1)],pp,caps=False,closed=False,angle=20);m.loft([[M@V3(s*u*math.sin(a),s*u*math.cos(a),-.004) for a in A[::-1]] for u in(.10,.5,1)],pp,caps=False,closed=False)
    for k in range(9):t=lerp(-1.9,1.9,k/8);s_=.105-.018*abs(t);shell(onK(t,.665,.026)@RX(-.10),s_,(met(0xf0b8a0,.8,1.12),met(0xf4e6d0,.8,1.1),met(0xc8b4dc,.8,1.12))[k%3])
    [m.lathe([(0,-.014),(.011,-.006),(.012,.004),(0,.012)],7,met(0xf8f4ff,.85,1.05),M=onK(t,.652,.036)) for t in[TAU*k/16 for k in range(16)]];return m.finish()
def a_cap_jungle():
    m=CP('a_cap_jungle',.55);go=met(0xf0b83a,.72,1.2,.02);gr=met(0x2f9a6a,.7,1.25);capd(m,lambda t:.625,lambda t,v:.022+.010*sstep(.8,1,v),cloth(0x8a2e24),n=32);hband(m,.655,.066,.030,go);[slab(m,poly(4,.020,0),0,.005,(gr,met(0xc8382a))[k%2],M=onK(t,.655,.035),bevel=.001) for k,t in enumerate([lerp(-2.2,2.2,i/12) for i in range(13)]) if abs(t)>.2];M=onK(0,.672,.036);m.lathe([(.040,-.002),(.042,.007),(.032,.013),(.028,.009),(0,.011)],10,go,M=M@RX(pi/2),angle=20);gem(m,M@TR(0,0,.012),.018,0x1a6a4a,0x8af0b8)
    CC=((0x1f7a3a,0x3aa84a,0x8ad84a),(0x1a6a8a,0x2fa8b8,0x8ae8e0),(0xb8301f,0xe85a2a,0xf8b83a))
    for row,(L,w,n,lean,v) in enumerate(((.26,.030,13,.30,.735),(.18,.026,14,.15,.715),(.11,.022,14,.0,.700))):          # a fan of feathers, standing
        for i in range(n):a=lerp(-1.35,1.35,(i+.5*(row%2))/(n-.5));B=K_(a,v,.030);feather(m,Matrix.Translation(B)@RY(a)@RX(-lean*.6-.10)@RZ(-a*.42),L*(1-.16*abs(a)/1.35),w,CC[row],t=.004,n=6)
    for q in(1,-1):m.lathe([(.030,-.006),(.032,.006),(.022,.012),(0,.013)],12,gr,M=onK(q*1.45,.52,.030)@RX(pi/2),angle=30);tassel(m,K_(q*1.45,.44,.040),.10,0xe85a2a,cap=0xf0b83a,r=.012)
    return m.finish()
def a_cap_peaks():
    m=HM('a_cap_peaks',HT(.58));rd=cloth(0xa83228,.76,1.16);gd=met(0xe0b048);mi=met(0xdce6ee,.8,1.1,.01);FB=(0x8a6a4c,0xa8866a,0x6e5038);capd(m,lambda t:.62,lambda t,v:.028+.040*sstep(.80,1,v),rd,n=30);earflaps(m,rd);furring(m,.640,.036,.070,FB,n=30,rows=2,out=.6)
    for q in(-.30,0,.30):M=onK(q,.735,.036)@RX(pi/2);r_=.034 if q==0 else .024;m.lathe([(r_,-.004),(r_*1.05,.004),(r_*.9,.008),(r_*.85,.006)],16,gd,M=M,angle=30);m.lathe([(r_*.86,.005),(0,.011)],16,mi,M=M,angle=60)
    T0=K_(0,1,.066);m.lathe([(.018,-.004),(.020,.006),(.010,.012),(.010,.022),(0,.024)],9,gd,M=Matrix.Translation(T0));[ribbon(m,[T0,T0+V3(a*.05,.035,-.05),T0+V3(a*.11,-.02,-.17),T0+V3(a*.14,-.14,-.22-.02*k)],.013,c,t=.002) for k,(a,c) in enumerate(((-1,0x2f6ac0),(-.5,0xf4f0e4),(0,0xc8382a),(.5,0x3a9a4a),(1,0xf0c030)))];return m.finish()
def a_cap_hive():
    m=HM('a_cap_hive');am=chit(0xc8781a,0xffc648);bk=chit(0x2a2028,0x6a5868);lw=lambda t:lerp(.595,.18,sstep(.72,.96,abs(wr(t))));capd(m,lw,lambda t,v:.024+.014*sstep(.8,1,v),bk,n=36);rim(m,lw,.026,.0075,am)
    for v0,v1,p in((.70,.76,am),(.815,.87,am),(.915,.965,am)):m.loft([[K_(TAU*j/32,v,.036+x) for j in range(32)] for v,x in((v0,.0),(v0+.008,.008),((v0+v1)/2,.011),(v1-.008,.008),(v1,.0))],p,caps=False,orient='K',angle=40)
    for q in(1,-1):S=spline([K_(q*.30,.80,.030),K_(q*.36,.86,.110),K_(q*.55,.86,.190)+V3(0,.03,.02),K_(q*.62,.80,.245)+V3(0,.02,.03)],4);m.tube(S,lambda u:.0085*(1-.35*u),7,bk);ball(m,.0165,am,M=Matrix.Translation(S[-1]),seg=8,rows=6);gem(m,onK(q*.60,.645,.034)@Matrix.Diagonal((1.5,1,1,1)),.026,0x8a3a08,0xffb030)
    nose(m,am,.595,.44,.09,.07);return m.finish()
def turban(m,cols,v=.625,d=.020,r=.055,n=5,tail=None,seed=1):          # wound cloth: overlapping rolls, crossing at the brow
    capd(m,lambda t:v+.04,lambda t,vv:d+.026,cloth(cols[0]),n=28)
    for k in range(n):
        q=(-1)**k;y=v+.030+.052*k;c=cloth(cols[k%len(cols)],.74,1.14);P=[];N=36
        for j in range(N):t=TAU*j/N;P.append(K_(t,min(.965,y+q*.040*math.cos(t)*(1-.10*k)),d+.018-.0015*k))
        R=[]
        for j in range(N):
            o=(P[j]-HC).normalized();up=(V3(0,1,0)-o*o.y).normalized();rr=r*(1-.07*k)*(1+.05*math.sin(j*2.3+k));R.append([P[j]+o*(rr*.62*math.cos(a))+up*(rr*.72*math.sin(a)) for a in[lerp(-pi*.62,pi*.62,i/6) for i in range(7)]])
        m.loft(R+[R[0]],c,caps=False,closed=False,orient='K',angle=60)
    if tail is not None:P=[K_(pi-.5,v+.06,.055),K_(pi-.45,.48,.070),K_(pi-.40,.30,.075)+V3(0,-.03,0),K_(pi-.40,.18,.080)+V3(.01,-.12,-.01)];ribbon(m,P,.040,tail,t=.004)
def a_cap_market():
    m=CP('a_cap_market',.50);go=met(0xf0b83a,.72,1.2);st=met(0xc8d0d8,.74,1.14);turban(m,(0x6a2f8a,0x7a3a9a,0x5a287a),n=4,tail=0x6a2f8a);T0=K_(0,1,.030);m.lathe([(.110,-.045),(.112,-.02),(.090,.030),(.050,.075),(.020,.105),(.010,.130),(0,.150)],18,st,M=Matrix.Translation(T0),angle=40);[m.tube([T0+V3(r_*math.sin(a),y,r_*math.cos(a)) for r_,y in((.113,-.02),(.092,.031),(.052,.076),(.022,.106))],.0042,5,go) for a in[TAU*k/8 for k in range(8)]]
    M=onK(0,.735,.085);gem(m,M,.024,0xa81a3a,0xff9ab0);[feather(m,M@TR(0,.018,-.006)@RZ(z)@RX(-.25),.17-.03*abs(z)*2,.022,(0xf8f4e8,0xe8d8f0,0xc8a0e0),t=.004,n=6) for z in(-.35,0,.35)];[m.lathe([(.0125,-.002),(.0130,.002),(.009,.003),(0,.0025)],9,go,M=onK(t,.600,.062)@RX(pi/2),angle=30) for t in[lerp(-1.3,1.3,k/9) for k in range(10)]];return m.finish()
def a_cap_fen():
    m=CP('a_cap_fen',.55);rd=grain(0x5a6a34,0x8a9a50,90);fe=rust(0x4a4e52,0x7a4a2a);rp=grain(0x8a7a4a,0xb0a068,300);capd(m,lambda t:.62,lambda t,v:.022+.020*sstep(.8,1,v),rd,n=30);[m.tube([K_(TAU*j/30,v,.026+.018*sstep(.8,1,v)) for j in range(31)],.0070,6,rp,caps=False) for v in(.635,.72,.80,.88)]
    M=onK(0,.755,.030)@RX(pi/2);m.lathe([(.046,-.004),(.047,.003),(.036,.008),(.020,.010),(.016,.024),(0,.028)],12,fe,M=M,angle=30);[m.lathe([(.028,-.004),(.029,.003),(.020,.008),(0,.010)],10,fe,M=onK(q,.745,.030)@RX(pi/2),angle=30) for q in(-1.0,-.5,.5,1.0,1.7,-1.7,2.5,-2.5)];mo=(0x5a7a2e,0x7a9a3e,0x8aa84a);furring(m,.628,.022,.046,mo,n=26,out=.55)
    [ribbon(m,[K_(t,.94,.030),K_(t,.96,.070)+V3(0,.03,0),K_(t,.90,.115)+V3(0,.02+.02*(k%2),0)],.010,(0x8a9a50,0x6a7a3a)[k%2],t=.002) for k,t in enumerate([TAU*i/9 for i in range(9)])];return m.finish()
def a_cap_sky():
    m=HM('a_cap_sky');lt=tone(0xa87848);br=met(0xe8bc5a);gs=lambda co,n,t:lerp(srgb(0x2a7aa8),srgb(0xc8f0ff),sstep(-.3,.95,n.y*.6+n.z*.35+n.x*.3));lw=lambda t:lerp(.605,.16,sstep(.74,.98,abs(wr(t))));capd(m,lw,lambda t,v:.018,lt,n=36);rim(m,lw,.020,.0070,tone(0x6a4628));crestline(m,.022,.0060,tone(0x6a4628),v0=.62,v1=.20)
    hband(m,.720,.030,.024,tone(0x5a3a24))          # a flier's cap, goggles pushed up
    for q in(1,-1):M=onK(q*.26,.720,.040)@RX(pi/2);m.lathe([(.054,-.022),(.056,.008),(.048,.018),(.042,.014),(.041,.004)],16,br,M=M,angle=30);m.lathe([(.042,.004),(.028,.010),(0,.013)],14,gs,M=M,ao=.2);[feather(m,onK(q*1.50,.60+.010*i,.024)@RZ(-q*(.55+.24*i))@RY(q*.30),.20-.022*i,.026,(0xf8fafd,0xdce8f4,0x6aa8e0),t=.004,n=6) for i in range(4)];M=onK(q*1.50,.590,.028)@RX(pi/2);m.lathe([(.024,-.006),(.025,.005),(.016,.010),(0,.011)],12,br,M=M,angle=30)
    m.tube([K_(q,.72,.052) for q in(-.06,0,.06)],.0085,6,br);furring(m,lambda t:.0,.0,.0,(0,),n=0) if 0 else None;return m.finish()
def a_cap_shire():
    m=CP('a_cap_shire',.55);p=met(0x9aa2a6,.74,1.14,.04);lt=tone(0x6a4628);st=(0xe0c070,0xc8a454,0xf0d890);capd(m,lambda t:.640,lambda t,v:.022+.012*sstep(.8,1,v),p,n=32);brim(m,.645,.018,.050,p,droop=.022,edge=met(0xc0c8cc),er=.0055);hband(m,.672,.030,.028,lt);crestline(m,.030,.0070,met(0xc0c8cc),v0=.69,v1=.69);strap_(m)
    for a in(-.30,-.12,.05,.20):          # ears of wheat tucked in the band
        B=K_(1.25+a*.5,.67,.034);T_1=B+V3(.03+a*.10,.19-.05*abs(a),-.02);m.tube([B,B.lerp(T_1,.5)+V3(.012,0,0),T_1],.0030,4,hexc(st[1]));d=(T_1-B).normalized();[ball(m,.0088,hexc(st[(k+q)%3]),M=Matrix.Translation(T_1-d*(.012*k)+V3(q*.0065,0,.004*q))@Matrix.Diagonal((.7,1.2,.7,1)),seg=6,rows=4) for k in range(5) for q in(1,-1)]
    return m.finish()
def a_cap():
    m=CP('a_cap',.54);lt=tone(0x7a5230,nz=.07);dk=tone(0x4e3420);capd(m,lambda t:lerp(.625,.50,sstep(1.2,2.4,abs(wr(t)))),lambda t,v:.018+.008*sstep(.8,1,v),lt,n=32);rim(m,lambda t:lerp(.625,.50,sstep(1.2,2.4,abs(wr(t)))),.020,.0075,dk);[m.tube([K_(t,lerp(.64 if abs(wr(t))<1.3 else .53,.97,u),.022+.008*sstep(.8,1,lerp(.64,.97,u))) for u in[i/6 for i in range(7)]],.0042,5,dk) for t in(0,pi/3,2*pi/3,pi,4*pi/3,5*pi/3)];ball(m,.013,met(0xc8a050),M=Matrix.Translation(K_(0,1,.028)),seg=8,rows=5)
    earflaps(m,lt,None,a0=1.0,a1=1.95,v1=.24,d=.016);[rivs(m,[(q*1.47,v)],.028,.0066) for q in(1,-1) for v in(.48,.38,.30)];return m.finish()
def a_postcap():
    m=CP('a_postcap',.56);bl=cloth(0x3a62a8,.76,1.18);dk=tone(0x24304a);go=met(0xe8c060);n=32
    R=[[K_(TAU*j/n,.655,.018) for j in range(n)],[K_(TAU*j/n,.70,.022) for j in range(n)]]+[[K_(0,1,.0)+V3(r*math.sin(TAU*j/n)*1.02,y-.02*math.cos(TAU*j/n),r*math.cos(TAU*j/n)) for j in range(n)] for r,y in((.262,-.060),(.270,-.028),(.250,.004),(.14,.018),(.02,.022))];m.loft(R,bl,caps=True,angle=40);hband(m,.672,.034,.022,dk);m.loft([[K_(a,.650,.016+k*.0)+V3(math.sin(a)*w,-.030*k,math.cos(a)*w) for a in[lerp(-.85,.85,j/12) for j in range(13)]] for k,w in((0,0),(.4,.040),(1,.085))]+[[K_(a,.650,.016)+V3(math.sin(a)*w,-.030*k-.008,math.cos(a)*w) for a in[lerp(-.85,.85,j/12) for j in range(13)]] for k,w in((1,.085),(0,0))],dk,caps=False,closed=False,angle=40)
    M=onK(0,.700,.034);m.lathe([(.022,-.002),(.023,.004),(.016,.007),(0,.008)],12,go,M=M@RX(pi/2),angle=30);S=spline([M@V3(-.010,.004,.008),M@V3(.008,.010,.010),M@V3(.012,-.004,.010),M@V3(-.002,-.012,.009)],3);m.tube(S,.0032,5,hexc(0x24304a));[feather(m,onK(1.15,.69,.026)@RZ(-.75-.18*i)@RX(-.2),.17-.02*i,.018,((0xf4f0e4,0xe0d8c8,0x8ab0e0),(0x5a80c8,0x3a62a8,0x24407a))[i%2],t=.004,n=6) for i in range(2)];return m.finish()
def a_padded_cap():
    m=HM('a_padded_cap');p=cloth(0xb8a888,.76,1.14);dk=cloth(0x8a7a5a);lw=lambda t:lerp(.62,.10,sstep(.72,.96,abs(wr(t))));capd(m,lw,lambda t,v:.022+.005*math.cos(t*14)*sstep(1,.8,v),p,n=56,rows=7,angle=60);rim(m,lw,.024,.0085,dk);[m.tube([K_(TAU*k/14+TAU/28,lerp(max(.12,lw(TAU*k/14+TAU/28))+.02,.95,u),.0185) for u in[i/7 for i in range(8)]],.0034,4,dk) for k in range(14)];ball(m,.014,dk,M=Matrix.Translation(K_(0,1,.024)),seg=7,rows=5);P=K_(0,.06,.012);[m.tube([K_(q*.95,.12,.018),K_(q*.5,.075,.014),P],.0062,5,dk) for q in(1,-1)];ball(m,.012,dk,M=Matrix.Translation(P),seg=7,rows=5);[m.tube([P,P+V3(q*.018,-.045,.012)],.0050,5,dk) for q in(1,-1)];return m.finish()
def a_bark_cap():
    m=CP('a_bark_cap',.54);bk=bark(0x7a5634,0xb08a5c);vn=tone(0x4e6e2c);lw=lambda t:lerp(.605,.42,sstep(.95,1.4,abs(wr(t))));n=11;capd(m,lw,.014,tone(0x4a3a28),n=33)
    for k in range(n):t=TAU*k/n;w=TAU/n*.47;l=lw(t);m.loft([[K_(t+u*w*(1 if v<.8 else 1),v,.022+.010*(1-u*u)) for u in(-1,-.4,.4,1)] for v in(l-.01+.02*(k%2),.68,.76,.84,.91,.965)],bk,caps=False,closed=False,orient='K',angle=30)
    m.tube([K_(TAU*j/36,.700+.010*math.sin(j*1.7),.036) for j in range(37)],.0080,6,vn,caps=False);[leaf(m,onK(t,.71,.040,roll=q)@RX(-.4),.050,.018,0x3e6a28,0x9ac850,t=.004,n=5) for t,q in((.35,.9),(.62,-.6),(-.8,1.0),(-1.05,-.7),(1.9,.8),(-2.1,-.9),(3.0,.6))];m.lathe([(.026,-.006),(.030,.004),(.018,.014),(.010,.030),(.014,.042),(0,.048)],8,bk,M=Matrix.Translation(K_(0,1,.024)),angle=30);return m.finish()
def cone(m,p,v,d,H,lean=(0,0),n=32,bend=None,rows=9,k0=1.0,pinch=0):          # a tall pointed crown
    B=[K_(TAU*j/n,v,d) for j in range(n)];C=V3(0,sum(b.y for b in B)/n,HC.z);R=[B]
    for i in range(1,rows+1):u=i/rows;c=C+V3(lean[0]*u*u,H*u,lean[1]*u*u)+(bend(u) if bend else V3(0,0,0));q=(1-u)**.92*k0+.012*u;R.append([c+V3((b.x-C.x)*q*(1+pinch*math.sin(u*19+j*.7)),(b.y-C.y)*(1-u),(b.z-C.z)*q*(1+pinch*math.sin(u*17+j*.9))) for j,b in enumerate(B)])
    m.loft(R,p,caps=True,angle=50,orient='K');return R
def rband(m,R,i0,f,h,p,o=.005):          # a hatband laid on a cone's own rings
    A=[a.lerp(b,f) for a,b in zip(R[i0],R[i0+1])];B=[a.lerp(b,min(1,f+h)) for a,b in zip(R[i0],R[i0+1])];c=sum(A,V3(0,0,0))/len(A);O=lambda q,k:q+V3(q.x-c.x,0,q.z-c.z).normalized()*k;m.loft([A,[O(q,o) for q in A],[O(q,o) for q in B],B],p,caps=False,angle=30,orient='T')
def c_hat_wizard():
    m=CP('c_hat_wizard',.56);p=cloth(0x5a3a8a,.72,1.2);go=met(0xe8c060);R=cone(m,p,.655,.020,.50,bend=lambda u:V3(.10*sstep(.45,1,u),-.07*sstep(.62,1,u),-.13*sstep(.4,1,u)),pinch=.022);brim(m,.655,.018,lambda a:.150+.012*math.sin(a*3),p,droop=.030,wav=.008,wf=5,edge=cloth(0x3a2460),er=.0060);rband(m,R,0,.02,.62,cloth(0xb8862e));M=onK(0,.71,.036);m.tube([M@V3(x,y,.002) for x,y in((-.024,-.020),(.024,-.020),(.024,.020),(-.024,.020),(-.024,-.020))],.0050,5,go,angle=40)
    r=random.Random(5);[starp(m,frame(R[i][j]+V3(R[i][j].x,0,R[i][j].z-HC.z).normalized()*.004,V3(R[i][j].x,.35,R[i][j].z-HC.z))@RZ(r.random()),r.uniform(.010,.018),go) for i,j in((2,2),(3,30),(2,26),(4,4),(3,9),(5,31),(2,14),(4,18),(3,22),(6,1))];m.lathe([(0,-.050),(.0062,-.046),(.0075,-.010),(.004,0),(0,.002)],7,met(0xc8a8ff,.8,1.2),M=Matrix.Translation(R[-1][0]+V3(0,-.012,0)));return m.finish()
def c_straw():
    m=CP('c_straw',.56);st=lambda co,n,t:np.minimum(1,srgb(0xe0c070)*(.80+.24*(.5+.5*math.sin(math.hypot(co.x,co.z)*330)))*lerp(.80,1.10,sstep(-.5,.8,n.y+n.z*.3)));n=34;R=[[K_(TAU*j/n,.665,.018) for j in range(n)]]+[[K_(0,1,0)+V3(r*math.sin(TAU*j/n),y,r*math.cos(TAU*j/n)) for j in range(n)] for r,y in((.232,-.070),(.224,-.020),(.200,.008),(.12,.016),(.01,.018))];m.loft(R,st,caps=True,angle=45,orient='K');brim(m,.668,.016,lambda a:.150+.006*math.sin(a*7),st,droop=.030,wav=.007,wf=4,t=.008);hband(m,.690,.036,.022,cloth(0xb8402a));r=random.Random(4)
    for k in range(26):t=TAU*k/26;P=K_(t,.668,.016)+V3(math.sin(t)*.150,-.030,math.cos(t)*.150);ribbon(m,[P,P+V3(math.sin(t+r.uniform(-.4,.4))*.024,-.006,math.cos(t+r.uniform(-.4,.4))*.024)],.0042,(0xe0c070,0xc8a454)[k%2],t=.0016)
    ribbon(m,[K_(2.7,.690,.030),K_(2.75,.60,.17)+V3(0,-.02,0),K_(2.8,.50,.175)+V3(0,-.05,0)],.016,0xb8402a,t=.003);return m.finish()
def c_hood_wool():
    m=Suit('c_hood_wool');m.hang=h_hat;m.hide=HD_HOOD;hood(m,cloth(0x6a5a48,.76,1.14,nz=.06),lining(0x4a3e34),peak=.12,edge=cloth(0xb8a078));return m.finish()
def c_hood_grey():
    m=Suit('c_hood_grey');m.hang=h_hat;m.hide=HD_HOOD;hood(m,cloth(0x9a9aa2),lining(0x5a5a64));return m.finish()
def c_veil():
    m=Suit('c_veil');m.hang=h_hat;m.hide=HD_HOOD;p=cloth(0x3a7a5a,.76,1.2);go=met(0xf0b83a);hood(m,p,lining(0x2a5a40),peak=.08,edge=go);m.loft([[K_(t,v,d,False) for t in[lerp(-1.02,1.02,j/16) for j in range(17)]] for v,d in((.475,.020),(.455,.034),(.36,.030),(.24,.026),(.12,.020),(.04,.012))],lambda co,n,t:np.minimum(1,srgb(0x6ab88a)*lerp(.84,1.12,sstep(-.5,.8,n.y*.4+n.z*.5+n.x*.3))),caps=False,closed=False,orient='K',hang=h_skull,angle=60);m.tube([K_(t,.468,.030) for t in[lerp(-1.02,1.02,j/16) for j in range(17)]],.0048,5,go,hang=h_skull);[m.lathe([(0,-.010),(.0062,-.004),(.007,.002),(0,.009)],6,go,M=Matrix.Translation(K_(t,.450,.040)),hang=h_skull) for t in[lerp(-.8,.8,k/8) for k in range(9)]];gem(m,Matrix.Translation(K_(0,.735,.040,True))@RX(-.2),.014,0x1a6a4a,0x8af0b8);return m.finish()
def crown(m,v,d,h,n,p,tip=None,pts='tri',w=.6,t=.006):          # a ring with points
    N=n*6;A=[TAU*j/N for j in range(N)]
    def top(a): u=(a/TAU*n)%1;x=abs(u-.5)*2;return h*(1-x)**(1.0 if pts=='tri' else .6)*(x<1)
    B=[K_(a,v,d) for a in A];y0=sum(b.y for b in B)/N;ring=lambda dy,o:[V3(b.x,b.y+(dy(a) if callable(dy) else dy),b.z)+V3(math.sin(a),0,math.cos(a))*o for a,b in zip(A,B)];m.loft([ring(-.018,-t),ring(-.018,t),ring(lambda a:.030+top(a)*.5,t+.004),ring(lambda a:.030+top(a),t+.010),ring(lambda a:.030+top(a),t+.004),ring(lambda a:.030+top(a)*.5,-t*.2),ring(-.018,-t)],p,caps=False,angle=30,orient='K')
    if tip:
        for k in range(n):a=TAU*(k+.5)/n;b=K_(a,v,d);tip(Matrix.Translation(V3(b.x,b.y+.030+h,b.z)+V3(math.sin(a),0,math.cos(a))*(t+.008)),k,a)
    return ring
def a_tincrown():
    m=CP('a_tincrown',.61);p=met(0xb8bcc4,.66,1.2,.12);r=random.Random(2);R=crown(m,.700,.050,.070,9,p,tip=lambda M,k,a:ball(m,.0085,p,M=M,seg=6,rows=4) if k!=3 else None);[stud(m,onK(TAU*k/12,.712,.060)@RX(pi/2),.0062,zone=None,paint=met(0x8a8e96),seg=6) for k in range(12)];M=onK(0,.715,.060);slab(m,poly(6,.016,.2),0,.006,met(0x7a3a2a),M=M,bevel=.002);m.tube([K_(q,.690-.004*math.cos(q*9),.060) for q in[TAU*j/40 for j in range(41)]],.0045,5,met(0x8a8e96),caps=False);return m.finish()
def x_bonecrown():
    m=CP('x_bonecrown',.61);b=met(0xe6dec8,.66,1.12,.04);dk=met(0x3a3444);gl=hexc(0x8ff8e0);hband(m,.695,.050,.046,dk)
    for k in range(11):          # finger-bones, standing in a ring
        t=TAU*k/11;h=(.17,.11,.135,.10)[k%4] if k else .20;B=K_(t,.690,.052);o=V3(math.sin(t),0,math.cos(t));P=[B+V3(0,-.02,0),B+o*.010+V3(0,h*.34,0),B+o*.016+V3(0,h*.68,0),B+o*.008+V3(0,h,0)];[m.tube([P[i],P[i].lerp(P[i+1],.5),P[i+1]],lambda u,i=i:(.0135-.0025*i)*(.72+.5*(2*u-1)**2),7,b) for i in range(3)];spike(m,Matrix.Translation(P[3]),.0085,.030,b,seg=6)
    skull(m,onK(0,.700,.070),.042,0xe6dec8,0x8ff8e0);[gem(m,onK(TAU*(k+.5)/11,.690,.056),.0085,0x1a8a7a,0xb8fff0) for k in range(11) if k not in(0,10)];return m.finish()
def x_redbandana():
    m=CP('x_redbandana',.66);p=cloth(0xb8382a,.74,1.2);wh=hexc(0xf4e8d8);lw=lambda t:lerp(.625,.55,sstep(.9,2.4,abs(wr(t))));capd(m,lw,lambda t,v:.024+.004*math.sin(t*5+v*20),p,n=32,rows=7);rim(m,lw,.026,.0085,p);r=random.Random(3);[ball(m,.0075,wh,M=onK(t,v,.029)@Matrix.Diagonal((1,1,.35,1)),seg=6,rows=4) for i,v in enumerate((.655,.725,.80,.87)) for t in[TAU*(k+.5*(i%2))/(16-3*i) for k in range(16-3*i)]]
    K=K_(pi,.560,.040);ball(m,.026,p,M=Matrix.Translation(K)@Matrix.Diagonal((1.2,.9,.8,1)),seg=8,rows=6);[ribbon(m,[K,K+V3(q*.045,-.045,-.030),K+V3(q*.060,-.13,-.034),K+V3(q*.045,-.20,-.030)],lambda u:.012+.018*u,0xb8382a,t=.003) for q in(1,-1)];return m.finish()
def c_hat_storm():
    m=CP('c_hat_storm',.56);yl=cloth(0xd8a62a,.76,1.16);nv=cloth(0x2a3a5a);capd(m,lambda t:.655,lambda t,v:.024+.018*sstep(.8,1,v),yl,n=32,rows=5);brim(m,.660,.022,lambda a:lerp(.085,.190,sstep(1.0,2.7,abs(wr(a)))),yl,droop=.075,edge=nv);[m.tube([K_(t,lerp(.68,.97,u),.030+.018*sstep(.8,1,lerp(.68,.97,u))) for u in[i/5 for i in range(6)]],.0045,5,nv) for t in(0,pi/3,2*pi/3,pi,4*pi/3,5*pi/3)];hband(m,.690,.026,.028,nv);strap_(m,0x2a3a5a);return m.finish()
def c_hat_river():
    m=CP('c_hat_river',.60);st=lambda co,n,t:np.minimum(1,srgb(0xd8b868)*(.78+.26*(.5+.5*math.sin(math.hypot(co.x,co.z)*260+math.atan2(co.x,co.z)*0)))*(1.05 if t%2 else .92));n=36;T0=K_(0,1,.105);r1=.40;R=[[T0+V3(r1*u*math.sin(TAU*j/n),-.225*u**1.12,r1*u*math.cos(TAU*j/n)) for j in range(n)] for u in(.02,.2,.4,.6,.8,1)];m.loft(R,st,caps=True,angle=50,orient='K');m.loft([[c+V3(0,-.008,0) for c in r] for r in R[::-1]],lining(0xa88a48),caps=False,angle=50);m.tube(R[-1]+[R[-1][0]],.0068,6,tone(0x8a6a30),caps=False);[m.tube([r[j]+V3(0,.002,0) for r in R[1:]],.0036,4,tone(0x9a7a38)) for j in range(0,n,4)];m.lathe([(.030,-.012),(.026,.004),(.010,.014),(0,.018)],10,cloth(0xb82e28),M=Matrix.Translation(T0));[m.tube([K_(q*1.35,.60,.05),K_(q*1.2,.36,.012),K_(q*.6,.13,.010),K_(0,.08,.010)],.0052,5,cloth(0xb82e28)) for q in(1,-1)];[ribbon(m,[K_(0,.08,.012),K_(0,.08,.018)+V3(q*.02,-.05,.01),K_(0,.08,.018)+V3(q*.026,-.10,.008)],.010,0xb82e28,t=.002) for q in(1,-1)];return m.finish()
def c_hat_dream():
    m=CP('c_hat_dream',.56);p=lambda co,n,t:np.minimum(1,lerp(srgb(0x5a48a0),srgb(0x161c48),sstep(1.62,2.05,co.y))*lerp(.78,1.25,sstep(-.6,.8,n.y*.4+n.z*.4+n.x*.2)));go=met(0xf6e6b0);R=cone(m,p,.660,.020,.62,lean=(.03,-.05));hband(m,.680,.040,.026,go);M=frame(R[3][0]+V3(0,0,.006),V3(0,.32,1));slab(m,crescent(.050,.40),0,.005,go,M=M@RZ(-.4),bevel=.0012);r=random.Random(9)
    [starp(m,frame(R[i][j]+V3(R[i][j].x,0,R[i][j].z-HC.z).normalized()*.004,V3(R[i][j].x,.3,R[i][j].z-HC.z))@RZ(r.random()),r.uniform(.008,.016),go,n=(4,5)[(i+j)%2],q=.4) for i,j in((1,5),(2,27),(1,10),(4,4),(5,29),(3,8),(2,15),(4,20),(6,2),(1,22),(5,12))];M=Matrix.Translation(R[-1][0]);starp(m,M@TR(0,.030,0),.036,hexc(0xfff8d8),q=.42,z0=-.005,z1=.005,ao=0);[m.tube([R[-1][0],R[-1][0]+V3(a,-.10,-.06),R[-1][0]+V3(a*1.6,-.26,-.10)],.0020,4,go) for a in(-.05,.0,.05)];return m.finish()
def c_hood_dead():
    m=Suit('c_hood_dead');m.hang=h_hat;m.hide=HD_HOOD;p=cloth(0x322c3e,.70,1.5);bn=met(0xe0d8c0,.7,1.1);hood(m,p,lining(0x1a2a24),peak=.17,d=.034,low=.08,edge=p,open_w=.84);[spike(m,Matrix.Translation(K_(q*.86,v,.050,True))@RZ(-q*1.3)@RX(.3),.010,.046,bn,seg=6) for q in(1,-1) for v in(.62,.50,.38,.26)];skull(m,Matrix.Translation(K_(0,.745,.062,True))@RX(-.25),.026,0xe0d8c0,0x5af0a0);return m.finish()
def c_hood_dark():
    m=Suit('c_hood_dark');m.hang=h_hat;m.hide=HD_HOOD;p=cloth(0x33304a,.72,1.4);hood(m,p,lining(0x1c1a2a),peak=.09,edge=tone(0x5a3a4a),open_w=.88);m.loft([[K_(t,v,d,False) for t in[lerp(-1.08,1.08,j/18) for j in range(19)]] for v,d in((.440,.018),(.425,.032),(.34,.034),(.24,.030),(.12,.022),(.03,.012))],cloth(0x4a2a5a,.74,1.3),caps=False,closed=False,orient='K',hang=h_skull,angle=50);[m.tube([K_(t,v-.05*gau(t,0,.5),.036) for t in[lerp(-1.0,1.0,j/14) for j in range(15)]],.0036,4,cloth(0x3a1e48),hang=h_skull) for v in(.37,.30)];return m.finish()
def c_hat_fen():
    m=CP('c_hat_fen',.56);p=cloth(0x3e3a2e,.74,1.35,nz=.08);R=cone(m,p,.655,.020,.40,bend=lambda u:V3(-.13*sstep(.35,1,u),-.11*sstep(.5,1,u),-.05*u),pinch=.035);brim(m,.655,.018,lambda a:.185+.016*math.sin(a*4+1),p,droop=.040,wav=.012,wf=3,edge=cloth(0x5a5238),er=.0060);rband(m,R,0,.02,.75,cloth(0x6a7a3a));[shroom(m,onK(t,.70,.036)@RZ(z)@RX(-.35),s_,met(c,.75,1.15)) for t,z,s_,c in((.95,-.5,1.5,0xb8482e),(1.15,-.2,1.1,0xb8482e),(.78,-.7,1.0,0xb8883e))]
    [leaf(m,onK(t,.70,.036)@RZ(z),.075,.020,*c,t=.003) for t,z,c in((1.3,-1.1,(0x4a6a2e,0x9ab850)),(.62,.8,(0x4a6a2e,0x9ab850)),(1.42,-.6,(0x8a6a1e,0xd8a040)))];feather(m,onK(1.5,.70,.030)@RZ(-.9)@RX(-.2),.21,.020,(0x4a4038,0x2e2a30,0x5a6a8a),t=.004,n=6);[m.tube([K_(t,.655,.18)+V3(0,-.040,0),K_(t,.655,.18)+V3(0,-.040-L,0)],.0024,4,hexc(0x9a9460)) for t,L in((2.0,.07),(2.3,.10),(-1.9,.08))];return m.finish()
def c_hat_lamp():
    m=CP('c_hat_lamp',.56);p=cloth(0xf4ecd8,.80,1.06);go=met(0xe8b440);am=cloth(0xe0862a);n=36;C0=[K_(TAU*j/n,.660,.018) for j in range(n)];y0=sum(c.y for c in C0)/n          # a tall folded hat, open at the top, with a flame on its face
    def ring(u):
        Q=[]
        for j,c in enumerate(C0):a=TAU*j/n;k=abs(math.cos(a));h=.36*(k**.75);z=lerp(1,.30,u**1.3);Q.append(V3(c.x*(1+.06*math.sin(pi*u)),y0+(c.y-y0)*(1-u)+u*(.11+h*1.0),(c.z-HC.z)*z+HC.z))
        return Q
    R=[ring(u) for u in(0,.2,.4,.6,.8,1)];m.loft(R,p,caps=False,angle=45,orient='K');m.loft([[V3(c.x*.94,c.y-.004,(c.z-HC.z)*.84+HC.z) for c in r] for r in R[::-1]],lining(0xd8a050),caps=False);m.tube(R[-1]+[R[-1][0]],.0070,6,go,caps=False);hband(m,.678,.040,.024,am);[hband(m,v,.008,.027,go) for v in(.660,.698)];O=crv([(0,.085),(.017,.050),(.038,.022),(.036,-.014),(.016,-.036),(0,-.040)],4);M=frame(R[2][0].lerp(R[3][0],.2)+V3(0,0,.004),V3(0,.35,1));slab(m,symm(O),0,.006,go,M=M,bevel=.0015);O=crv([(0,.044),(.010,.022),(.019,.004),(.016,-.016),(0,-.024)],4);slab(m,symm(O),.005,.009,am,M=M,bevel=.001)
    [ribbon(m,[K_(pi+q*.25,.66,.026),K_(pi+q*.25,.45,.050),K_(pi+q*.25,.30,.055)+V3(0,-.06,0)],.022,0xf4ecd8,t=.003) for q in(1,-1)];return m.finish()
def c_hat_sands():
    m=CP('c_hat_sands',.50);turban(m,(0xf0e2c0,0xf0e2c0,0xe0c894),n=5,tail=0xf0e2c0,r=.052);M=onK(0,.725,.080);m.lathe([(.024,-.004),(.026,.006),(.016,.012),(0,.013)],12,met(0xf0b83a),M=M@RX(pi/2),angle=30);gem(m,M@TR(0,0,.011),.014,0x1a8a8a,0x9af8f0);m.tube([K_(lerp(-1.0,1.0,i/12),.655-.030*math.cos(lerp(-1.5,1.5,i/12)),.066) for i in range(13)],.0036,4,met(0xf0b83a));return m.finish()
def c_circlet():
    m=CP('c_circlet',.99);go=met(0xf0c050,.74,1.2,.02);hide_=[];m.hide=[];m.hang=h_hat;P=lambda t,v,d:K_(t,v,d,True);v=lambda t:.640+.020*math.cos(t);A=[TAU*j/44 for j in range(45)];m.tube([P(t,v(t),.006) for t in A],.0082,6,go,caps=False,squash=.7);[m.tube([P(q*lerp(.02,.50,u),v(0)+.030*math.sin(u*pi)-.0*u,.010) for u in[i/8 for i in range(9)]],.0052,5,go) for q in(1,-1)];M=frame(P(0,.672,.014),V3(0,.1,1));gem(m,M@Matrix.Diagonal((.85,1.3,1,1)),.022,0x1a4ab8,0xa8d8ff);[gem(m,frame(P(q*.34,v(.34)+.010,.012),V3(math.sin(q*.34),.1,math.cos(.34))),.010,0x1a4ab8,0xa8d8ff) for q in(1,-1)];return m.finish()
def c_hat_scholar():
    m=CP('c_hat_scholar',.56);p=cloth(0x3a2a5a,.72,1.3);go=met(0xe0b850);n=32;R=[[K_(TAU*j/n,.655,.018) for j in range(n)],[K_(TAU*j/n,.695,.020) for j in range(n)]];T0=K_(0,1,0);R+=[[T0+V3(r*math.sin(TAU*j/n)+.045*k,y-.045*k*math.sin(TAU*j/n)*1.0,r*math.cos(TAU*j/n)*.98-.010*k) for j in range(n)] for r,y,k in((.300,-.085,.5),(.318,-.050,.9),(.290,-.018,1.0),(.17,.006,1.0),(.02,.010,1.0))];m.loft(R,p,caps=True,angle=50,orient='K');hband(m,.672,.036,.022,go) if 0 else hband(m,.672,.036,.022,cloth(0x5a3a8a));C=T0+V3(.045,.012,-.010);ball(m,.014,go,M=Matrix.Translation(C),seg=8,rows=5);S=spline([C,C+V3(.12,.004,.05),C+V3(.265,-.030,.085),C+V3(.300,-.10,.090)],4);m.tube(S,.0046,5,go);tassel(m,S[-1],.075,0xe0b850,r=.0105);M=onK(-.55,.70,.050);m.lathe([(.020,-.002),(.021,.004),(.014,.007),(0,.008)],12,go,M=M@RX(pi/2),angle=30);return m.finish()
def c_hat_shire():
    m=CP('c_hat_shire',.56);ck=[srgb(q) for q in(0x6a5a40,0x54462e,0x8a7a58)];n=36;T0=K_(0,1,0);R=[[K_(TAU*j/n,.650,.018) for j in range(n)]]+[[T0+V3(r*math.sin(TAU*j/n)*1.03,y,r*math.cos(TAU*j/n)+z) for j in range(n)] for r,y,z in((.284,-.088,.006),(.300,-.060,.014),(.284,-.030,.012),(.20,-.004,.004),(.10,.004,0),(.02,.006,0))]
    for i in range(6):m.loft([R[i],R[i+1]],lambda co,nn,t,i=i:ck[(t//2%2)+(i%2)]*lerp(.80,1.12,sstep(-.6,.8,nn.y*.4+nn.z*.4+nn.x*.2)),caps=False,angle=55,orient='K')
    ball(m,.015,cloth(0x54462e),M=Matrix.Translation(T0+V3(0,.006,0)),seg=8,rows=5);V=[[K_(a,.655,.016)+V3(math.sin(a)*w,-.022*k,math.cos(a)*w) for a in[lerp(-.95,.95,j/12) for j in range(13)]] for k,w in((0,0),(.4,.036),(1,.074))];m.loft(V+[[c+V3(0,-.009,0) for c in r] for r in V[::-1]],cloth(0x54462e),caps=False,closed=False,angle=40);return m.finish()
