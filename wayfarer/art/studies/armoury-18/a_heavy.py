from suit import *
gau=lambda x,c,w:math.exp(-((x-c)/w)**2)
wr=lambda t:(t+pi)%TAU-pi          # -pi..pi
def mailp(a,b):
    A,B=srgb(a),srgb(b);return lambda co,n,t:(A if t%2 else B)*lerp(.84,1.12,sstep(-.6,.8,n.y*.4+n.z*.4+n.x*.3))
def mail_sleeve(m,s,v0,v1,a=0x4e5a66,b=0x74828e,rows=5,n=9,d=.012):
    A=AT['arm'+s];limb(m,'arm'+s,[(-.02,d-.004),(v0+.1,d-.006),(v1,d-.008)],hexc(a),n=12);scalesL(m,'arm'+s,v0,v1,rows,n,d-.004,mailp(a,b),drop=1.5,lift_=.005)
def mailskirt(m,y1,y0,r0,r1,a=0x4e5a66,b=0x74828e,rows=4,n=22): scalesS(m,y1,y0,rows,n,lambda y:lerp(r1,r0,(y-y0)/(y1-y0)),mailp(a,b),drop=1.5,lift_=.006)
def fauld(m,y,lames,paint,edge=None,n=30,er=.004,lap=.012,split=0):
    """hoops below the belt: lames (height, r top, r bottom)"""
    for h,r0,r1 in lames:
        skirt(m,[(y+lap,r0-.006),(y,r0),(y-h+.004,r1),(y-h,r1-.002),(y-h+.002,r1-.010)],paint,n=n,angle=35,hang=h_skirt(cl=0,leg=.45));
        if edge:m.tube([V3(math.sin(TAU*j/n)*r1*1.10,y-h+.003,math.cos(TAU*j/n)*r1*.92) for j in range(n+1)],er,5,edge,caps=False,angle=60,hang=h_skirt(cl=0,leg=.45))
        y-=h
    return y
def cuirass(m,p,ridge=.012,belly=.010,d=.020,top=1.075,bot=.795,n=32,wing=0,back=.6,ty=None):
    """breast and back in one shell, keeled in front"""
    def D(y): return lambda t:d+ridge*gau(wr(t),0,.16)*sstep(bot-.02,.93,y)+belly*gau(y,.90,.10)*(.4+.6*math.cos(t))*(1 if math.cos(t)>0 else back)+wing*gau(abs(wr(t)),.62,.30)*gau(y,1.0,.09)
    trunk(m,[(top,D(top)),(1.045,D(1.045)),(1.0,D(1.0)),(.955,D(.955)),(.91,D(.91)),(.865,D(.865)),(.825,D(.825)),(bot,D(bot))],p,n=n,angle=26);return D
def gorget(m,p,edge=None,r=.088,y0=1.105,y1=1.185,flare=.012,n=24):
    R=[neckring(m,y0-.03,r+.050,None,n),neckring(m,y0,r+.026,None,n),neckring(m,(y0+y1)/2-.006,r+.002,None,n),neckring(m,y1,r+flare,None,n),neckring(m,y1-.004,r+flare-.010,None,n),neckring(m,y0+.02,r-.008,None,n)];m.loft(R,p,caps=False,hang=h_neck,angle=30,orient='T')
    if edge:Q=neckring(m,y1,r+flare,None,n);m.tube(Q+[Q[0]],.0055,6,edge,caps=False,hang=h_neck,angle=60)
def boot(m,s,p,sole=None,top=.42,flare=.012,trim=None,toe=1.0,over=1.03,th=.012,cuff=None,pointy=0,heel=0):
    """a shaft on the shin and a shoe in the foot's box"""
    b='shin'+s;Q=RF['box']['foot'+s];cx=(Q[0]+Q[3])/2;hw=(Q[3]-Q[0])/2*over;y0=Q[1];z0,z1=Q[2]-.006,Q[5]+.004;H=h_box('foot'+s);so=sole or hexc(0x2a2028)
    limb(m,b,[(top+.012,flare-.010),(top,flare),(top+.05,flare-.001),(.72,th*.55),(.90,th*.8),(1.06,th*1.1)],p,n=14)
    R=[]
    for u,w,h in((0,.62,.095),(.06,.80,.118),(.20,.88,.135),(.36,.92,.135),(.50,.98,.112),(.66,1.03,.088),(.82,.98,.072),(.93,.78*(1-.35*pointy),.056),(1,.42*(1-.6*pointy),.040)):
        z=lerp(z0,z1+.018*pointy,u);c=[(1,0.012),(1.0,.35),(.86,.72),(.45,.97),(0,1.0),(-.45,.97),(-.86,.72),(-1.0,.35),(-1,0.012)];R.append([V3(cx+x*hw*w,y0+.012+h*y*toe,z) for x,y in c])
    m.loft(R,p,caps=True,closed=True,hang=H,angle=40)
    R=[[V3(cx+x*hw*w*1.05,y0+y,lerp(z0-.004,z1+.004+.018*pointy,u)) for x,y in((1,0),(1,.016),(-1,.016),(-1,0))] for u,w in((0,.62),(.07,.84),(.22,.90),(.5,1.0),(.70,1.05),(.86,.97),(.95,.76*(1-.3*pointy)),(1,.44*(1-.5*pointy)))];m.loft(R,so,caps=True,hang=H,angle=40)
    if trim:hoopL(m,b,top,flare,.0060,trim)
    if cuff:limb(m,b,[(top-.02,flare+.002),(top-.03,flare+.012),(top+.02,flare+.016),(top+.12,flare+.012),(top+.13,flare+.003)],cuff,n=14)
def kneecop(m,s,p,r=.052,trim=None,z=.0,out=.066,bulge=.026):          # a domed plate over the knee, with a ridge across it
    b='shin'+s;D=lambda a,v:.011+bulge*max(0,math.cos(a*.95))**.8*(1-(abs(v)/.30)**1.7)+(.006 if abs(v)<.03 else 0);vs=(-.25,-.17,-.07,0,.07,.17,.25);w=lambda v:1.25*(1-.35*(abs(v)/.25)**2)
    R=[[L_(b,w(v)*u,v,D(w(v)*u,v)) for u in[i/5-1 for i in range(11)]] for v in vs];m.loft(R,p,caps=False,closed=False,hang=h_joint(b),orient=b,angle=28)
    if trim:E=[r_[0] for r_ in R]+R[-1][1:]+[r_[-1] for r_ in R[::-1][1:]]+R[0][::-1][1:];m.tube(E,.0046,5,trim,hang=h_joint(b),caps=False,angle=60)
def greave(m,s,p,trim=None,d=.012,v0=.14,v1=.98,ridge=.008):
    limb(m,'shin'+s,[(v0,d-.008),(v0+.01,d)]+[(lerp(v0,v1,u),(lambda t,u=u:d+ridge*gau(wr(t),0,.35))) for u in(.12,.4,.7,1)]+[(v1+.005,d-.008)],p,n=14,angle=28)
    if trim:hoopL(m,'shin'+s,v0+.01,d,.0052,trim);hoopL(m,'shin'+s,v1,d,.0052,trim)
def cuisse(m,s,p,trim=None,d=.010,v0=.10,v1=.90,ridge=.005):
    limb(m,'leg'+s,[(v0,d-.008)]+[(lerp(v0,v1,u),(lambda t,u=u:d+ridge*gau(wr(t),0,.4))) for u in(0,.3,.65,1)]+[(v1+.005,d-.008)],p,n=14,angle=28)
    if trim:hoopL(m,'leg'+s,v1,d,.0050,trim)
def vambrace(m,s,p,trim=None,v0=.10,v1=.92,d=.012,flare=.0,ridge=.004):
    limb(m,'fore'+s,[(v0,d-.008),(v0+.01,d+.006),(lerp(v0,v1,.4),d),(lerp(v0,v1,.75),d-.001),(v1,d+flare),(v1+.005,d+flare-.008)],p,n=12,angle=28)
    if trim:hoopL(m,'fore'+s,v0+.01,d+.006,.0048,trim,n=12);hoopL(m,'fore'+s,v1,d+flare,.0048,trim,n=12)
def cuff(m,s,p,trim=None,v0=.42,v1=.96,d=.012,flare=.026):          # a gauntlet's bell, wide end up
    limb(m,'fore'+s,[(v0+.01,d+flare-.010),(v0,d+flare),(lerp(v0,v1,.5),d+flare*.35),(lerp(v0,v1,.85),d),(v1,d+.002),(v1+.01,d-.006)],p,n=12,angle=28)
    if trim:hoopL(m,'fore'+s,v0,d+flare,.0052,trim,n=12)
def knuckles(m,s,p,trim=None):
    q=RF['box']['hand'+s];g=sg(s);H=h_box('hand'+s);cx=(q[0]+q[3])/2;z=(q[2]+q[5])/2          # a plate over the back of the hand, which faces out
    for i,(y0,y1,w) in enumerate(((.660,.622,.050),(.626,.590,.054),(.594,.560,.050))):
        X=(q[3] if g>0 else q[0])+g*.004;R=[[V3(X-g*(.016*(abs(u)**2)),y,z+u*w*1.0) for u in(-1,-.5,0,.5,1)]+[V3(X-g*(.010+.016*(abs(u)**2)),y,z+u*w*1.0) for u in(1,.5,0,-.5,-1)] for y in(y0,(y0+y1)/2,y1)];m.loft(R,p,hang=H,angle=30)
def arming(m,h=0x4a3c38,v1=.52,d=.006):          # the padded sleeve under the plates, to the middle of the forearm
    c=tone(h,nz=.05);both2(lambda s,g:limb(m,'fore'+s,[(-.08,d-.001),(.2,d),(v1,d),(v1+.02,d-.006)],c,n=12))
def H_(m,*h): m.hide=hides(*h)
CH_FULL=(H_CH,H_AR,[['fore',-9,.50]])
def rivetline(m,f,n,r,p,**k):
    for i in range(n):stud(m,f(i/(n-1)),r,zone=None,paint=p,seg=7,**k)
# ---- helms
def low_open(brow=.60,cheek=.30,back=.20,w=.62,soft=.16):          # an open face: up over the brow, down round the cheeks
    return lambda t:lerp(brow,lerp(cheek,back,sstep(1.2,2.6,abs(wr(t)))),sstep(w-soft,w+soft,abs(wr(t))))
def rim(m,low,d,r,p,n=36,hat=False,a0=0,a1=TAU,hang=None,**k): P=[K_(t,low(t),(d(t,low(t)) if callable(d) else d),hat) for j in range(n+1) for t in[lerp(a0,a1,j/n)]];m.tube(P,r,6,p,caps=not(a1-a0>6.28),angle=60,hang=hang or (h_hat if hat else h_skull),**k)
def crestline(m,d,r,p,v0=.62,v1=.62,sq=1.6,n=14,hat=False): P=[K_(0,lerp(v0,1,i/(n/2)),d,hat) if i<=n/2 else K_(pi,lerp(1,v1,(i-n/2)/(n/2)),d,hat) for i in range(n+1)];m.tube(P,r,7,p,squash=sq,angle=60,hang=h_hat if hat else h_skull)
def aventail(m,d,a=0x4e5a66,b=0x74828e,a0=.78,a1=TAU-.78,rows=4,n=20,y1=1.315,y0=1.135,r0=.262,r1=.215):
    R=[]
    for r in range(rows):
        yt=lerp(y0,y1,(r+1)/rows);h=(y1-y0)/rows*1.5;Q=[[],[],[]]
        for j in range(n*2+1):
            t=lerp(a0,a1,j/(2*n));lo=1 if (j+r)%2 else .62
            for q,(yy,dd) in enumerate(((yt+.004,-.004),(yt-h*.5*lo,.004),(yt-h*lo,.006))):rr=lerp(r1,r0,(yy-y0)/(y1-y0))+dd;Q[q].append(V3(math.sin(t)*rr,yy,math.cos(t)*rr-.004))
        m.loft(Q,mailp(a,b),caps=False,closed=False,hang=lambda co:(2,'head','spine',.35*sstep(1.26,1.12,co.y),0),angle=28,orient='T')
def slit(m,v,w,h,d,col=0x14101a,z=0):          # eyes: a dark bar let into a visor
    P=[];
    for s_ in(1,-1):
        c=[(.16,-h),(w,-h*.9),(w+.05,0),(w,h*.9),(.16,h)];m.loft([[K_(s_*a,v+q,d+e) for a,q in c] for e in(-.004,.0035)],hexc(col),hang=h_skull,angle=20,ao=0)
HD_HELM=[['hair',-9,9],['brow',-9,9]]
def a_cuirass_iron():
    m=Suit('a_cuirass_iron',neck=1);p=met(0x98a4ae,.76,1.14,.03);e=met(0xc2ccd4);dk=met(0x5a6670)
    H_(m,*CH_FULL);D=cuirass(m,p);yoke(m,1.075,D(1.075),p,neck=.098,ny=1.135);gorget(m,p,e)
    hoopT(m,1.070,lambda t:D(1.07)(t)+.001,.0065,e);seam(m,lambda y:T_(0,y,D(y)(0)+.001),1.06,.80,10,.0070,e)
    for s_ in(1,-1):seam(m,lambda u:T_(s_*lerp(.10,1.15,u),lerp(1.05,.945,u**.8),D(1.0)(s_*lerp(.10,1.15,u))+.001),0,1,8,.0048,e)          # a raised chevron
    arming(m);mailskirt(m,.80,.60,.176,.225);beltT(m,.795,.044,.034,tone(0x5a3522));buckle(m,0,.795,.036,.021,met(0xc8a050))
    y=fauld(m,.775,((.052,.190,.204),(.050,.204,.218)),p,e)
    both2(lambda s,g:(mail_sleeve(m,s,.12,.95),(pauldron(m,s,((.030,-.012,.106,.120),(.002,-.044,.112,.118)),p,e),dome(m,s,.112,.082,p,e,y=.012,out=.006,sp=1.0)),stud(m,Matrix.Translation(AT['arm'+s]+V3(g*.112,.022,0))@RZ(-g*pi/2),.0085,zone=None,paint=met(0xc8a050),hang=lambda co:(2,'arm'+s,'spine',.45,0))))
    studsT(m,[(q*a,1.052) for a in(.55,.95,1.35,1.9,2.4,2.9) for q in(1,-1)],.030,.0058,met(0xc8a050));return m.finish()
def a_helm_iron():
    m=Suit('a_helm_iron');m.hide=HD_HELM;m.hang=h_skull;p=met(0x98a4ae,.76,1.14,.03);e=met(0xc2ccd4);lw=low_open(.585,.36,.24)
    aventail(m,0);helm(m,lw,6,lambda t,v:.020+.012*sstep(.8,1,v),p,n=36);rim(m,lw,.022,.0085,e);crestline(m,.030,.0095,e,v0=.585,v1=.24)
    N=[[K_(q*w,v,d) for q,d in((-1,.022),(-.5,.032),(.5,.032),(1,.022),(.5,.018),(-.5,.018))] for v,w in((.60,.105),(.54,.080),(.47,.075),(.42,.105),(.40,.090))];m.loft(N,e,angle=30)          # nasal
    for k in range(12):t=TAU*(k+.5)/12;stud(m,onK(t,lw(t)+.045,.022)@RX(pi/2),.0068,zone=None,paint=met(0xc8a050),seg=7)
    m.lathe([(.014,-.004),(.016,.006),(.010,.016),(.006,.034),(0,.040)],8,e,M=Matrix.Translation(K_(0,1,.030)));return m.finish()
def a_gaunt_iron():
    m=Suit('a_gaunt_iron');m.dye=[['hand',0x5a4636]];p=met(0x98a4ae,.76,1.14,.03);e=met(0xc2ccd4)
    both2(lambda s,g:(cuff(m,s,p,e),knuckles(m,s,p),[stud(m,onL('fore'+s,t,.52,.036)@RX(pi/2),.0062,zone=None,paint=met(0xc8a050),hang=h_limb('fore'+s)) for t in(pi/2*g-.9,pi/2*g,pi/2*g+.9)]));m.hide=[['fore',.50,9]];return m.finish()
def a_greaves_iron():
    m=Suit('a_greaves_iron');p=met(0x8a96a0,.76,1.14,.03);e=met(0xc2ccd4);dk=tone(0x4a3c38)
    both2(lambda s,g:(limb(m,'leg'+s,[(-.12,.004),(.1,.004),(.5,.003),(1.04,.003)],dk,n=12),limb(m,'shin'+s,[(-.06,.002),(.3,.003),(.7,.003),(1.0,.004)],dk,n=12),cuisse(m,s,p,e,v0=.22),greave(m,s,p,e,v0=.18),kneecop(m,s,p,trim=e),stud(m,TR(AT['shin'+s].x,AT['shin'+s].y,AT['shin'+s].z+.134)@RX(pi/2),.0085,zone=None,paint=met(0xc8a050),hang=h_joint('shin'+s))));m.hide=hides(H_LG,H_SH);return m.finish()
def a_sabatons_iron():
    m=Suit('a_sabatons_iron');p=met(0x818d98,.76,1.14,.03);e=met(0xc2ccd4)
    def f(s,g):
        boot(m,s,p,hexc(0x2e2a34),top=.60,flare=.016,trim=e,pointy=.35);q=RF['box']['foot'+s];cx=(q[0]+q[3])/2;hw=(q[3]-q[0])/2
        for i,z in enumerate((.035,.075,.115,.150)):h=(.118,.098,.083,.066)[i];w=(.98,1.04,1.0,.80)[i];m.loft([[V3(cx+math.sin(a)*hw*w*k*1.04,q[1]+.016+math.cos(a)*h*k,z+d) for a in[lerp(-1.5,1.5,j/8) for j in range(9)]] for k,d in((.99,-.012),(1.05,-.004),(1.06,.006),(1.0,.010))],e if i==0 else p,caps=False,closed=False,hang=h_box('foot'+s),angle=30)
    both2(f);m.hide=[['foot',-9,9],['shin',.62,9]];return m.finish()
