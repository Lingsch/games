from a_heavy3 import *
BR=lambda:met(0xd0983a)
def rows_(y1,y0,k,n,off=.5): return [(TAU*(j+off*(i%2))/n,lerp(y1,y0,i/(k-1))) for i in range(k) for j in range(n)]
def a_mail_chain():
    m=Suit('a_mail_chain',neck=1);a,b=0x5e6872,0x8c98a4;cl=cloth(0x8a3228);H_(m,H_CH,H_AR,[['fore',-9,.90]]);under(m,hexc(a),.008);scalesT(m,1.05,.78,8,19,.012,mailp(a,b),drop=1.5,lift_=.006);yoke(m,1.060,.010,mailp(a,b),neck=.100,ny=1.135)
    m.loft([neckring(m,1.055,.200,.180),neckring(m,1.09,.178,.168),neckring(m,1.125,.140,.134),neckring(m,1.165,.104),neckring(m,1.185,.098),neckring(m,1.184,.088)],mailp(a,b),caps=False,angle=20,orient='T',hang=lambda co:h_neck(co) if math.hypot(co.x,co.z)<.13 else (2,'spine','spine',0,0))
    both2(lambda s,g:(sleeve(m,s,[(0,.006),(.5,.006),(1.0,.006)],hexc(a)),scalesL(m,'arm'+s,-.02,1.0,6,10,.012,mailp(a,b),drop=1.5),limb(m,'fore'+s,[(-.06,.010),(.3,.010),(.94,.006)],hexc(a),n=12),scalesL(m,'fore'+s,-.05,.82,5,9,.014,mailp(a,b),drop=1.5),hoopL(m,'fore'+s,.92,.012,.0060,tone(0x6a4228),n=12)))
    skirt(m,[(.79,.172),(.62,.206),(.44,.236),(.438,.226)],cl,n=30,wav=.04);scalesS(m,.79,.52,6,22,lambda y:lerp(.232,.180,(y-.52)/.27),mailp(a,b),drop=1.5,lift_=.006)
    beltT(m,.795,.044,.030,tone(0x5a3522));buckle(m,0,.795,.034,.022,BR());P=[Sx(t,.752-.020*math.cos(t-.7),.204) for t in[TAU*i/24 for i in range(25)]];m.tube(P,.0105,6,tone(0x6a4228),squash=.6,caps=False,hang=H_TAS);[stud(m,frame(Sx(t,.752-.020*math.cos(t-.7),.212),V3(math.sin(t),0,math.cos(t)))@RX(pi/2),.0065,zone=None,paint=BR(),seg=6,hang=H_TAS) for t in[TAU*i/12+.13 for i in range(12)]]
    both2(lambda s,g:dome(m,s,.104,.062,tone(0x6a4228),met(0xb0b8c0),y=.026,out=.002,rows=4));strapT(m,-.95,.85,None,d=.030,w=.018,buck=BR());strapT(m,pi-.85,pi+.95,None,d=.030,w=.018);return m.finish()
def a_mail_scale():
    m=Suit('a_mail_scale',neck=1);lt=tone(0x5a3a28);sc=lambda co,n,t:np.minimum(1,(srgb(0xb8763a) if t%3==0 else srgb(0x8f9aa6) if t%3==1 else srgb(0x737e8a))*lerp(.76,1.18,sstep(-.6,.8,n.y*.5+n.z*.4+n.x*.2)));H_(m,*CH_FULL);under(m,lt,.010);arming(m,0x5a3a28)
    scalesT(m,1.05,.78,6,13,.016,sc,drop=1.45,lift_=.010);yoke(m,1.060,.018,lt,neck=.098,ny=1.142);collar(m,lt,r=.096,y0=1.11,y1=1.195,gap=.30,trim=BR());studsT(m,[(t,1.066) for t in[TAU*k/18 for k in range(18)]],.022,.0062,BR())
    beltT(m,.795,.050,.034,tone(0x3e2a20));gem(m,onT(0,.795,.040),.016,0x1a6a5a,0x7ae0c0);[m.box((.018,.034,.006),BR(),bevel=.002,segs=1,M=onT(t,.795,.037)) for t in(.35,-.35,.8,-.8,1.5,-1.5,2.3,-2.3,pi)]
    skirt(m,[(.78,.176),(.66,.200),(.565,.214),(.56,.204)],lt,n=26,hang=H_TAS);scalesS(m,.775,.545,4,14,lambda y:lerp(.226,.186,(y-.545)/.23),sc,drop=1.45,lift_=.010)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.010),(1.02,.008)],lt,n=12);scalesL(m,'arm'+s,.06,.72,3,7,.014,sc,drop=1.5,lift_=.009);dome(m,s,.108,.070,lt,BR(),y=.022,out=.004);M=Matrix.Translation(onA(s,.050,.072,0))@RZ(-g*.55);m.lathe([(.026,-.002),(.027,.006),(.016,.010),(0,.018)],12,BR(),M=M,hang=H_SH_(s),angle=30);[stud(m,M@TR(.052*math.sin(a),-.014,.052*math.cos(a)),.0055,zone=None,paint=BR(),seg=6,hang=H_SH_(s)) for a in[TAU*k/7 for k in range(7)]]
    both2(f);return m.finish()
def a_mail_brig():
    m=Suit('a_mail_brig',neck=1);v=cloth(0x7a2338,.72,1.22);rv=met(0xe0b858);lt=tone(0x3e2a24);H_(m,*CH_FULL);D=cuirass(m,v,ridge=.006,belly=.012,d=.020);yoke(m,1.075,D(1.075),v,neck=.098,ny=1.138);collar(m,v,r=.095,y0=1.11,y1=1.195,gap=.20,trim=met(0xe0b858));arming(m,0x3a3444)
    for r in range(6):
        y=1.045-.045*r
        for k in range(12):
            t=TAU*(k+.5)/12
            for dx,dy in((0,.0055),(-.030/.8,-.004),(.030/.8,-.004)):stud(m,onT(t+dx,y+dy,D(y)(t+dx)+.0005)@RX(pi/2),.0046,zone=None,paint=rv,seg=5)
        hoopT(m,y-.022,lambda t:D(y-.022)(t)-.0010,.0028,srgb_(0x521626),seg=5)
    for y in(1.02,.965,.91,.855):m.tube([T_(-.13,y,.036),T_(.13,y,.036)],.0085,6,lt,squash=.6);buckle(m,.05,y,.040,.014,rv)
    seam(m,lambda y:T_(0,y,D(y)(0)+.001),1.06,.80,8,.0055,lt);beltT(m,.795,.040,.034,lt);buckle(m,0,.795,.038,.020,rv);mailskirt(m,.79,.555,.174,.218,rows=4)
    for c in(0,1.05,-1.05,2.1,-2.1,pi):
        P=panel(m,c-.47,c+.47,.775,.620,.192,.222,v,rv,n=5,rows=3,t=.008,er=.0040);[stud(m,frame(P(u,w,.0005),V3(math.sin(c+(u-.5)*.94),0,math.cos(c+(u-.5)*.94)))@RX(pi/2),.0046,zone=None,paint=rv,seg=5,hang=H_TAS) for u in(.2,.5,.8) for w in(.35,.70)]
    both2(lambda s,g:(mail_sleeve(m,s,.30,1.0),limb(m,'arm'+s,[(-.12,.014),(.02,.026),(.25,.030),(.46,.022),(.47,.012)],v,n=14),hoopL(m,'arm'+s,.455,.020,.0060,rv),[seam(m,lambda u:L_('arm'+s,a,lerp(-.05,.44,u),.028-.002*u),0,1,4,.0042,rv,hang=h_limb('arm'+s)) for a in[TAU*k/6 for k in range(6)]]));return m.finish()
srgb_=lambda h:hexc(h)
FUR=(0xe8e0d2,0xd4c8b4,0xf4efe4,0xc2b49c)
def a_mail_frost():
    m=Suit('a_mail_frost',neck=1);hd=tone(0x7a5a40);a,b=0x5a6c80,0x9ab0c4;H_(m,*CH_FULL);under(m,hexc(a),.010);scalesT(m,1.04,.78,7,18,.014,mailp(a,b),drop=1.5,lift_=.006);arming(m,0x6a5040);yoke(m,1.075,.014,hd,neck=.100,ny=1.14)
    HM=h_mantle;R=mring(ks=(0,.25,.5,.8),reach=.270,y0=1.055,front=.125);m.loft(R,hd,caps=False,hang=HM,angle=50,orient='T')
    for k,(q,L,n,sd) in enumerate(((.74,.095,26,3),(.52,.085,24,5),(.30,.075,20,7),(.12,.060,16,9))):r_=mring(ks=(q,),reach=.270,y0=1.055,front=.125,n=n)[0];furband(m,[(p,V3(p.x,.02,p.z).normalized(),V3(p.x*1.2,-.75,p.z*1.2).normalized()) for p in r_],L,FUR,.55,sd,hang=HM,w=1.25)
    beltT(m,.795,.056,.034,tone(0x5a3c2a));slab(m,crv([(-.034,-.020),(.034,-.020),(.040,.010),(0,.026),(-.040,.010)],3,True),0,.012,bone,M=onT(0,.795,.036),bevel=.003);[spike(m,onT(q*.30,.80,.040)@RZ(-q*1.7),.008,.060,bone,seg=6) for q in(1,-1)]
    skirt(m,[(.785,.174),(.66,.200),(.57,.212),(.568,.202)],tone(0x4a3626),n=24)
    for c,w in((0,.40),(.85,.40),(-.85,.40),(1.7,.40),(-1.7,.40),(2.55,.40),(-2.55,.40)):P=panel(m,c-w,c+w,.775,.52,.186,.232,hd,None,n=5,rows=4,t=.008,tip=.020);furband(m,[(P(u/6,1),V3(math.sin(c+(u/6-.5)*2*w),0,math.cos(c+(u/6-.5)*2*w)),V3(0,-1,0)) for u in range(7)],.050,FUR,.5,int(c*10)+9,hang=H_TAS)
    both2(lambda s,g:(limb(m,'arm'+s,[(-.05,.008),(.5,.010),(1.02,.008)],hd,n=12),[ribbon(m,[L_('arm'+s,a+.0,v,.013) for a in[TAU*i/10 for i in range(11)]],.006,0x3e2a20,hang=h_limb('arm'+s)) for v in(.62,.82)],furL(m,'fore'+s,.40,.010,.055,FUR,n=11,hang=None) if 0 else furL(m,'fore'+s,.38,.010,.055,FUR,n=11)))
    for q in(1,-1):M=onT(q*.10,1.005,.045);m.tube([M@V3(-q*.030,0,0),M@V3(q*.030,0,0)],.0085,7,bone)
    ribbon(m,[T_(-.12,1.005,.040),T_(.12,1.005,.040)],.007,0x3e2a20,t=.003);return m.finish()
def a_mail_plains():
    m=Suit('a_mail_plains',neck=1);lt=met(0x6a3e2a,.74,1.25);la=hexc(0xe8c060);fl=cloth(0x2f7a78,.76,1.16);rd=cloth(0xb03a2a);coat(m,fl,d=.010,sk=(.78,.34,.178,.262),wav=.04,fold=6,cuffv=.96);m.neck=1
    lamT(m,1.045,.80,5,15,.016,lt,la);yoke(m,1.055,.020,rd,neck=.098,ny=1.14);furT(m,1.052,.024,.045,(0x5a4030,0x6e4e38,0x8a6448),n=26,out=.4)
    m.loft([neckring(m,1.10,.130),neckring(m,1.15,.112),neckring(m,1.20,.118),neckring(m,1.196,.106)],rd,caps=False,hang=h_neck,angle=50,orient='T');furband(m,[(p,V3(p.x,.5,p.z).normalized(),V3(p.x*3,-.6,p.z*3).normalized()) for p in neckring(m,1.198,.114,None,20)],.034,(0x5a4030,0x6e4e38,0x8a6448),.6,5,hang=h_neck,w=1.2)
    sash(m,.792,.060,.032,cloth(0xe0a030),knot=.55,tails=.20,ends=0xe0a030);H=h_skirt(cl=.35,leg=.7)
    for c,w in((.62,.50),(-.62,.50),(1.75,.52),(-1.75,.52)):P=panel(m,c-w,c+w,.765,.44,.196,.258,lt,rd,n=6,rows=5,t=.008,hang=H,er=.0065);[m.tube([P(u,v,.003),P(u,v+.07,.003)],.0042,4,la,hang=H,ao=.3) for u in(.2,.4,.6,.8) for v in(.12,.37,.62,.85)]
    bandS(m,.375,.258,.030,la,wav=.04,fold=6,yr=(.78,.34),hang=h_skirt(cl=.25,leg=.55))
    both2(lambda s,g:(pauldron(m,s,((.074,.020,.052,.112),(.026,-.022,.106,.124),(-.018,-.062,.118,.126)),lt,la,ed=.0042),[m.tube([onA(s,.124*math.cos(a),-.028,.124*math.sin(a)),onA(s,.127*math.cos(a),-.050,.127*math.sin(a))],.0042,4,la,hang=H_SH_(s),ao=.3) for a in(-1.2,-.6,0,.6,1.2)],limb(m,'fore'+s,[(.66,.012),(.665,.018),(.90,.016),(.905,.008)],rd,n=12),hoopL(m,'fore'+s,.665,.017,.0050,la,n=12)));return m.finish()
def a_mail_canyon():
    m=Suit('a_mail_canyon',neck=1);du=cloth(0x8a6238,.74,1.16);dk=tone(0x5a3c22);st=met(0x9aa0a2,.7,1.2);sh=cloth(0xd8c8a4);H_(m,H_CH,H_AR,H_FO);under(m,sh,.008);yoke(m,1.075,.008,sh,neck=.098,ny=1.13);n=26;a=.42
    trunk(m,[(y,(lambda t:.020+.010*gau(abs(wr(t)),a,.12))) for y in(1.075,1.03,.98,.93,.88,.83,.79)],du,n=n,a0=a,a1=TAU-a)
    A=[a+(TAU-2*a)*j/n for j in range(n+1)];m.loft([[T_(t,1.075,.020) for t in A],[T_(t,1.075,.020).lerp(V3(math.sin(t)*.108,1.145,math.cos(t)*.104),.5)+V3(0,.010,0) for t in A],[V3(math.sin(t)*.108,1.140,math.cos(t)*.104) for t in A]],du,caps=False,closed=False,hang=lambda co:h_neck(co) if math.hypot(co.x,co.z)<.14 else (0,'spine','spine',0,0),angle=50,orient='T')
    skirt(m,[(.79,.172),(.66,.192),(.57,.200),(.568,.190)],tone(0x4a3a30),n=24);H=h_skirt(cl=.6,leg=.62)
    for c0,c1 in((a,pi-.06),(pi+.06,TAU-a)):panel(m,c0,c1,.80,.235,.184,.285,du,None,n=9,rows=7,t=.006,hang=H);panel(m,c0+.02,c1-.02,.262,.236,.283,.290,dk,None,n=9,rows=1,t=.006,hang=H)
    for q in(1,-1):          # lapels
        m.loft([[T_(q*lerp(a-.02,a+w,u),y,.026+.006*u) for u in(0,.5,1)] for y,w in((1.085,.60),(1.03,.52),(.96,.34),(.88,.12),(.84,.02))],dk,caps=False,closed=False,orient='T',angle=30)
        slab(m,crv([(-.036,-.044),(.034,-.044),(.040,.030),(.020,.046),(-.030,.046),(-.042,.020)],2,True),0,.007,st,M=onT(q*1.02,.955,.030),bevel=.003);[stud(m,onT(q*1.02+dx,.955+dy,.038)@RX(pi/2),.0052,zone=None,paint=BR(),seg=6) for dx in(-.17,.17) for dy in(-.034,.034)]
    slab(m,crv([(-.070,-.052),(.070,-.052),(.084,.030),(.040,.056),(-.040,.056),(-.084,.030)],2,True),0,.007,st,M=onT(pi,.965,.028),bevel=.003);[stud(m,onT(pi+dx,.965+dy,.036)@RX(pi/2),.0055,zone=None,paint=BR(),seg=6) for dx in(-.40,.40) for dy in(-.040,.030)]
    beltT(m,.790,.044,.030,tone(0x4a2e1c));buckle(m,0,.790,.036,.026,BR());P=[T_(lerp(-1.0,.95,i/11),lerp(1.04,.83,i/11),.034) for i in range(12)];ribbon(m,P,.021,0x4a2e1c,t=.004);[m.lathe([(.0068,-.020),(.0072,.012),(.0055,.020),(0,.023)],7,BR() if i%3 else st,M=onT(lerp(-1.0,.95,u),lerp(1.04,.83,u),.041,roll=-.35)) for i,u in enumerate([.12+.085*k for k in range(10)])]
    ribbon(m,[V3(math.sin(t)*.120,1.128-.030*max(0,math.cos(t)),math.cos(t)*.118+.006) for t in[TAU*i/16 for i in range(17)]],.030,0xb83a2a,hang=h_neck);m.loft([[V3(-.070,1.110,.128),V3(0,1.100,.150),V3(.070,1.110,.128)],[V3(-.038,1.06,.158),V3(0,1.055,.172),V3(.038,1.06,.158)],[V3(-.004,1.010,.178),V3(0,1.008,.182),V3(.004,1.010,.178)]],cloth(0xb83a2a),caps=False,closed=False,hang=h_neck,orient='T')
    both2(lambda s,g:(sleeve(m,s,[(0,.016),(.35,.018),(.75,.016),(1.0,.014)],du),limb(m,'fore'+s,[(-.06,.016),(.3,.016),(.88,.020),(.885,.010)],du,n=12),limb(m,'fore'+s,[(.62,.018),(.625,.024),(.90,.028),(.905,.018)],dk,n=12),pauldron(m,s,((.060,.006,.076,.116),(.012,-.040,.112,.122)),st,None),[stud(m,Matrix.Translation(onA(s,.106*math.cos(a),.022,.106*math.sin(a)))@RY(-a if g>0 else a+pi)@RZ(-pi/2),.0060,zone=None,paint=BR(),seg=6,hang=H_SH_(s)) for a in(-1.1,0,1.1)]));m.neck=1;return m.finish()
def shellp(co,n,t): A=(0xf0d8c4,0xe8a890,0xf6ecd8,0xc8b8d8)[t%4];return np.minimum(1,srgb(A)*lerp(.76,1.10,sstep(-.6,.8,n.y*.5+n.z*.4+n.x*.2)))
def a_mail_isles():
    m=Suit('a_mail_isles',neck=1);wv=grain(0x9a7a48,0xc8a464,60);wv2=grain(0x8a6a3c,0xb89454,60);rp=grain(0xb89a60,0xd8c08a,300);tp=cloth(0x7a3a26);H_(m,H_CH,[['arm',-9,.40]]);both2(lambda s,g:(sleeve(m,s,[(0,.010),(.30,.016),(.40,.020),(.405,.010)],wv2),[ribbon(m,[L_('arm'+s,t,.38,.020),L_('arm'+s,t,.50,.026),L_('arm'+s,t+.05,.62,.026)],.012,(0xc8a860,0xb08c48)[k%2],hang=h_limb('arm'+s)) for k,t in enumerate([TAU*q/12 for q in range(12)])]));under(m,wv,.008);scalesT(m,1.035,.79,5,11,.015,shellp,drop=1.5,lift_=.011);yoke(m,1.060,.014,wv,neck=.110,ny=1.128)
    m.tube([T_(t,1.052,.022) for t in[TAU*i/28 for i in range(29)]],.0095,6,rp,caps=False)
    for i,q in enumerate((-.42,-.28,-.14,0,.14,.28,.42)):L=.048-.022*abs(q)*2;slab(m,[(-.010,0),(.010,0),(.006,-L*.5),(0,-L)],-.003,.004,bone,M=onT(q,1.030-.028*math.cos(q*3),.036),bevel=.0015)
    m.tube([T_(q,1.075-.045*math.cos(q*2.4),.032) for q in[lerp(-.62,.62,i/12) for i in range(13)]],.0050,5,rp);beltT(m,.792,.040,.032,rp);[m.tube([T_(t,.772,.036),T_(t+.16,.812,.036)],.0042,4,tone(0x8a6a38)) for t in[TAU*k/20 for k in range(20)]]
    skirt(m,[(.776,.178),(.64,.206),(.50,.232),(.498,.222)],tp,n=30,wav=.03);H=H_TAS
    for y,r_,hh in((.70,.200,0xf0e0bc),(.60,.219,0xf0e0bc),(.53,.231,0xf0e0bc)):bandS(m,y,r_,.010,cloth(hh),hang=h_skirt())
    for k in range(16):t=TAU*k/16;slab(m,[(-.020,-.022),(.020,-.022),(0,.022)],0,.003,cloth(0xe8c890) if k%2 else cloth(0x2f8a8a),M=frame(Sx(t,.65,.214),V3(math.sin(t),.12,math.cos(t))),bevel=.0005,hang=h_skirt())
    for k in range(26):t=TAU*(k+.5)/26;ribbon(m,[Sx(t,.512,.228),Sx(t+.02,.46,.240),Sx(t-.01,.405-.02*(k%3),.246)],.011,(0xc8a860,0xb08c48)[k%2],hang=h_skirt(cl=.5,leg=.6))
    both2(lambda s,g:([m.tube([L_('arm'+s,t,.30+.03*math.sin(t*2),.004) for t in[TAU*i/12 for i in range(13)]],.0085,6,rp,caps=False,hang=h_limb('arm'+s))],[m.lathe([(.0,-.012),(.011,-.004),(.012,.004),(0,.014)],7,shellp,M=onL('arm'+s,pi/2*g+a,.33,.014)@RX(pi),hang=h_limb('arm'+s)) for a in(-1.0,-.5,0,.5,1.0)]));return m.finish()
def a_mail_jungle():
    m=Suit('a_mail_jungle',neck=1);ct=cloth(0xf0e2c0,.8,1.08);go=met(0xf0b83a,.72,1.2,.02);jd=met(0x2f9a6a,.7,1.25);rd=met(0xb8352a);H_(m,H_CH,[['arm',-9,.40]]);under(m,ct,.014);yoke(m,1.075,.014,ct,neck=.108,ny=1.130)
    for y in(1.00,.955,.91,.865,.82):hoopT(m,y,.0125,.0040,cloth(0xc8b080),seg=5)
    for k in range(14):t=TAU*(k+.5)/14;seam(m,lambda y:T_(t,y,.0135),1.03,.80,7,.0038,cloth(0xc8b080),seg=5)
    for i,(w,y0,y1,p) in enumerate(((.88,1.085,.995,go),(.66,1.005,.950,go),(.42,.958,.905,go))):m.loft([[T_(lerp(-w,w,j/12),y,.026+.004*i+dd) for j in range(13)] for y,dd in((y0,-.006),(y0-.002,.0),(y1+.002,.004),(y1,-.004))],p,caps=False,closed=False,orient='T',angle=30)
    M=onT(0,.990,.036);m.lathe([(.040,-.002),(.041,.006),(.032,.011),(.028,.008),(0,.010)],8,go,M=M@RX(pi/2)@RY(pi/8),angle=20);gem(m,M@TR(0,0,.011),.018,0x1a6a4a,0x8af0b8);[slab(m,[(-.011,-.011),(.011,-.011),(.011,.011),(-.011,.011)],0,.004,(jd,rd)[k%2],M=onT(q*(.24+.17*k),1.043,.031),bevel=.001) for k in range(4) for q in(1,-1)]
    for k in range(11):t=lerp(-.86,.86,k/10);y=.985 if abs(t)>.66 else .940 if abs(t)>.42 else .895;m.lathe([(0,-.012),(.0075,-.006),(.008,.004),(0,.010)],7,jd if k%2 else go,M=onT(t,y,.036))
    beltT(m,.792,.050,.032,go);[slab(m,poly(4,.016,0),0,.004,(jd,rd)[k%2],M=onT(TAU*k/12,.792,.033),bevel=.001) for k in range(12)];skirt(m,[(.776,.178),(.66,.202),(.60,.210),(.598,.200)],ct,n=26)
    r=random.Random(4)
    for row,(y,rr,L,n) in enumerate(((.655,.206,.155,18),(.715,.200,.135,18),(.770,.192,.110,18))):
        for i in range(n):t=TAU*(i+.5*(row%2))/n;feather(m,frame(Sx(t,y,rr),V3(math.sin(t),.05,math.cos(t)))@RZ(pi+r.uniform(-.1,.1))@RX(-.14),L*r.uniform(.92,1.08),.026,((0x1f7a3a,0x3aa84a,0x8ad84a),(0x1a6a8a,0x2fa8b8,0x8ae8e0),(0xb8301f,0xe85a2a,0xf8b83a))[row],hang=h_skirt(cl=.35,leg=.6))
    both2(lambda s,g:(sleeve(m,s,[(0,.010),(.25,.012),(.36,.013),(.365,.004)],ct),limb(m,'arm'+s,[(.44,.002),(.445,.010),(.62,.010),(.625,.002)],go,n=14),[gem(m,onL('arm'+s,pi/2*g+a,.53,.011),.009,0x1a6a4a,0x8af0b8,hang=h_limb('arm'+s)) for a in(-.7,0,.7)],dome(m,s,.090,.050,go,None,y=.030,out=.0,rows=3),[feather(m,Matrix.Translation(onA(s,.062+.018*math.cos(a),.060,.060*math.sin(a)))@RY(g*(pi/2)-a*g)@RX(1.75),.095,.020,((0x1f7a3a,0x3aa84a,0x8ad84a),(0xb8301f,0xe85a2a,0xf8b83a),(0x1a6a8a,0x2fa8b8,0x8ae8e0))[k%3],hang=H_SH_(s)) for k,a in enumerate((-1.2,-.7,-.25,.25,.7,1.2))]));return m.finish()
def a_mail_peaks():
    m=Suit('a_mail_peaks',neck=1);rd=cloth(0xa83228,.76,1.16);gd=met(0xe0b048);mi=met(0xdce6ee,.8,1.1,.01);a,b=0x5e6872,0x8c98a4;coat(m,rd,d=.010,sk=(.78,.40,.178,.254),wav=.035,fold=8,cuffv=.96);m.neck=1
    scalesT(m,1.045,.80,7,18,.014,mailp(a,b),drop=1.5,lift_=.006);yoke(m,1.055,.018,cloth(0xe0a030),neck=.098,ny=1.14);FB=(0x8a6a4c,0xa8866a,0x6e5038)
    furT(m,1.055,.020,.050,FB,n=28,out=.45);furband(m,[(p,V3(p.x,.3,p.z).normalized(),V3(p.x*2,-.8,p.z*2).normalized()) for p in neckring(m,1.180,.112,None,20)],.050,FB,.6,5,hang=h_neck,w=1.25);m.loft([neckring(m,1.10,.120),neckring(m,1.18,.112),neckring(m,1.176,.098)],rd,caps=False,hang=h_neck,orient='T')
    for t,y,r_ in((0,.945,.062),(pi,.945,.066),(1.30,.930,.044),(-1.30,.930,.044)):M=onT(t,y,.030)@RX(pi/2);m.lathe([(r_,-.004),(r_*1.03,.004),(r_*.94,.009),(r_*.86,.007)],22,gd,M=M,angle=30);m.lathe([(r_*.87,.006),(r_*.55,.011),(0,.014)],22,mi,M=M,angle=60);[stud(m,M@TR(r_*.95*math.sin(q),.007,r_*.95*math.cos(q)),.0042,zone=None,paint=met(0xc03a2a),seg=6) for q in[TAU*k/8 for k in range(8)]]
    for q in(1,-1):ribbon(m,[T_(q*.32,.985,.034),T_(q*.55,1.05,.036),V3(q*.128,1.150,.03),V3(q*.128,1.150,-.03),T_(pi-q*.55,1.05,.036),T_(pi-q*.34,.99,.034)],.012,0x4a2e1c,t=.003)
    sash(m,.792,.058,.034,cloth(0x2f7a9a),knot=-.45,tails=.24,ends=0x2f7a9a);PF=(0x2f6ac0,0xf4f0e4,0xc8382a,0x3a9a4a,0xf0c030)
    for k in range(14):t=TAU*(k+.5)/14;panel(m,t-.13,t+.13,.752-.010*(k%2),.690,.202,.216,cloth(PF[k%5]),None,n=2,rows=2,t=.003,hang=h_skirt(cl=.4,leg=.5))
    bandS(m,.425,.248,.034,cloth(0xe0a030),wav=.035,fold=8,yr=(.78,.40),hang=h_skirt(cl=.25,leg=.55))
    both2(lambda s,g:(limb(m,'fore'+s,[(.60,.014),(.605,.024),(.94,.022),(.945,.010)],cloth(0xe0a030),n=12),furL(m,'fore'+s,.62,.020,.036,FB,n=11,dn=1),pauldron(m,s,((.066,.012,.066,.114),(.016,-.036,.110,.122)),met(0x8c98a4),gd)));return m.finish()

def chit(a,b): A,B=srgb(a),srgb(b);return lambda co,n,t:np.minimum(1,lerp(A,B,sstep(-.1,.95,n.y*.55+n.z*.45+n.x*.15))*lerp(.85,1.12,sstep(-.6,.8,n.y)))
def a_mail_hive():
    m=Suit('a_mail_hive',neck=1);am=chit(0xc8781a,0xffc648);bk=chit(0x2a2028,0x6a5868);fz=(0xf0c060,0xe0a040,0xf8dc98);H_(m,*CH_FULL);arming(m,0x3a2c30);under(m,tone(0x3a2c30),.008)
    for i in range(6):y1=1.050-.046*i;trunk(m,[(y1+.006,.012),(y1,.022),(y1-.024,.030),(y1-.048,.031),(y1-.054,.018)],bk if i%2 else am,n=26,angle=40)
    yoke(m,1.060,.018,bk,neck=.100,ny=1.14);P=neckring(m,1.13,.128,.120,24);[furband(m,[(p+V3(0,dy,0),V3(p.x,.35,p.z).normalized(),V3(p.x*3,-.7,p.z*3).normalized()) for p in P],L,fz,.7,sd,hang=lambda co:(2,'spine','spine',0,0),w=1.3) for dy,L,sd in((-.012,.085,3),(.012,.065,8),(.032,.050,5))]
    gem(m,onT(0,.965,.034),.024,0xb85a08,0xffd060);[gem(m,onT(q*.42,.985,.034),.013,0xb85a08,0xffd060) for q in(1,-1)]
    y=.786
    for i,(h,r0,r1) in enumerate(((.054,.184,.210),(.054,.208,.224),(.052,.222,.228),(.046,.226,.220))):skirt(m,[(y+.006,r0-.008),(y,r0),(y-h*.5,r1+.004),(y-h,r1),(y-h-.004,r1-.012)],am if i%2 else bk,n=26,angle=40,hang=h_skirt(cl=0,leg=.5));y-=h
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],tone(0x3a2c30),n=12);H=H_SH_(s)
        for i in range(3):b=.18+.27*i;limb(m,'arm'+s,[(b-.01,.010),(b,.018),(b+.14,.024),(b+.24,.022),(b+.25,.010)],bk if i%2 else am,n=14,angle=40)
        M=dome(m,s,.118,.086,am,None,y=.010,out=.010);dome(m,s,.090,.062,bk,None,y=.052,out=-.010)
        for z in(-.045,.045):spike(m,M@TR(0,.055,z)@RZ(-g*.9),.012,.052,bk,seg=6,hang=H)
    both2(f);return m.finish()
def a_mail_market():
    m=Suit('a_mail_market',neck=1);pu=cloth(0x6a2f8a,.74,1.2);go=met(0xf0b83a,.72,1.2);tq=cloth(0x1f8f96);coat(m,pu,d=.010,sk=(.78,.44,.178,.250),wav=.05,fold=8,cuffv=.96,bell=.014);m.neck=1
    for r in range(6):
        for k in range(17):t=TAU*(k+.5*(r%2))/17;y=1.030-.042*r;M=onT(t,y,.017)@RX(pi/2-.18);m.lathe([(.0225,-.002),(.0230,.002),(.0195,.0042),(.0175,.0026),(0,.0030)],9,go if (k*3+r)%7 else met(0xc8d0d4),M=M,angle=30);m.box((.007,.0045,.007),tone(0x5a2a10),bevel=0,M=M@TR(0,.0025,0)) if (k+r)%2==0 else None
    yoke(m,1.055,.018,tq,neck=.098,ny=1.142);hoopT(m,1.055,.022,.0072,go);collar(m,tq,r=.094,y0=1.11,y1=1.19,gap=.30,trim=go)
    sash(m,.792,.062,.034,cloth(0xd8482a),knot=.45,tails=.22,ends=0xd8482a);[tassel(m,Sx(t,.742,.206),.050,(0xf0b83a,0x1f8f96,0xd8482a)[k%3],r=.0080,hang=h_skirt(cl=.3,leg=.4)) for k,t in enumerate([TAU*q/13+.2 for q in range(13)])]
    P=[Sx(t,.752,.202) for t in[TAU*i/26 for i in range(27)]];m.tube(P,.0062,6,go,caps=False,hang=H_TAS);bandS(m,.470,.246,.040,tq,wav=.05,fold=8,yr=(.78,.44),hang=h_skirt(cl=.25,leg=.55));bandS(m,.495,.243,.008,go,wav=.05,fold=8,yr=(.78,.44),hang=h_skirt(cl=.25,leg=.55))
    def f(s,g):
        limb(m,'fore'+s,[(.74,.026),(.745,.032),(.94,.032),(.945,.020)],tq,n=12);hoopL(m,'fore'+s,.745,.031,.0050,go,n=12);dome(m,s,.108,.070,tq,go,y=.018,out=.004);M=Matrix.Translation(AT['arm'+s]+V3(g*.004,.018,0))@RZ(-g*.42)
        for k in range(9):a=TAU*k/9;m.lathe([(.0175,-.002),(.0180,.002),(.0150,.004),(0,.0032)],9,go,M=M@TR(.095*math.sin(a),.026,.095*math.cos(a))@RY(a)@RX(1.0),angle=30,hang=H_SH_(s))
        gem(m,M@TR(0,.070,0)@RX(-pi/2),.016,0xa81a3a,0xff9ab0,hang=H_SH_(s))
    both2(f);return m.finish()
def a_mail_fen():
    m=Suit('a_mail_fen',neck=1);rd=grain(0x5a6a34,0x8a9a50,90);fe=rust(0x4a4e52,0x7a4a2a);sk_=cloth(0x4a5a4a,.74,1.2);rp=grain(0x8a7a4a,0xb0a068,300);coat(m,sk_,d=.010,sk=(.78,.48,.176,.234),wav=.03,cuffv=.94);m.neck=1
    lamT(m,1.05,.80,3,26,.016,rd,None,lift_=.006);yoke(m,1.062,.018,rd,neck=.100,ny=1.14);[hoopT(m,y,.026,.0062,rp) for y in(1.052,.968,.885)]
    for t,y,r_ in((0,.995,.040),(.52,.935,.034),(-.52,.935,.034),(.10,.880,.030),(1.05,1.0,.034),(-1.05,1.0,.034),(1.6,.92,.036),(-1.6,.92,.036),(pi,.98,.046),(pi-.7,.91,.034),(pi+.7,.91,.034)):M=onT(t,y,.028)@RX(pi/2);m.lathe([(r_,-.004),(r_*1.02,.003),(r_*.8,.007),(r_*.42,.009),(r_*.34,.018),(0,.021)],12,fe,M=M,angle=30);[m.tube([M@V3(r_*1.05*math.sin(a),.004,r_*1.05*math.cos(a)),M@V3(r_*.62*math.sin(a),.009,r_*.62*math.cos(a))],.0036,4,rp) for a in(.8,2.4,3.9,5.5)]
    mo=(0x5a7a2e,0x7a9a3e,0x8aa84a);furT(m,1.06,.020,.040,mo,n=24,out=.55,seed=6);beltT(m,.795,.044,.032,tone(0x4a3a24));m.tube([onT(-.05,.795,.040)@V3(-.026,0,0),onT(.05,.795,.040)@V3(.026,0,0)],.0095,7,bone);[m.box((.040,.050,.026),tone(0x5a4a2e),bevel=.006,segs=1,M=onT(t,.765,.046)) for t in(1.0,-1.25)]
    r=random.Random(9);[ribbon(m,[Sx(t,.775,.200),Sx(t+r.uniform(-.05,.05),.66,.222),Sx(t+r.uniform(-.08,.08),.56-.03*(k%3),.240)],.013,(0x6a7a3a,0x8a9a50,0x4a5a2e)[k%3],t=.002,hang=h_skirt(cl=.45,leg=.55)) for k,t in enumerate([TAU*q/24 for q in range(24)])]
    both2(lambda s,g:(pauldron(m,s,((.074,.020,.050,.112),(.030,-.020,.104,.124)),rd,rp,ed=.0055),furL(m,'arm'+s,.42,.014,.045,mo,n=10,seed=4),hoopL(m,'arm'+s,.42,.017,.0062,rp),[hoopL(m,'fore'+s,v,.016,.0055,rp,n=12) for v in(.35,.52,.69)]));return m.finish()
def a_mail_sky():
    m=Suit('a_mail_sky',neck=1);wh=cloth(0xf2f4f8,.84,1.06);bl=cloth(0x4a8ad0,.78,1.16);si=met(0xccd8e4,.78,1.1);go=met(0xe8c060);coat(m,bl,d=.010,sk=(.78,.50,.176,.232),wav=.04,cuffv=.94);m.neck=1;r=random.Random(2)
    FC=((0xf6f8fc,0xdce8f4,0x9ac4ec),(0xf6f8fc,0xc8e0f4,0x6aa8e0),(0xffffff,0xeaf2fa,0xb8d8f4))
    for row in range(6):
        y=.835+.043*row;n=15
        for i in range(n):t=TAU*(i+.5*(row%2))/n;feather(m,onT(t,y,.018+.002*(row%2))@RZ(pi+r.uniform(-.08,.08))@RX(-.13),.086,.0290,FC[(i+row)%3],t=.003,n=5)
    yoke(m,1.068,.022,si,neck=.100,ny=1.138);gorget(m,si,go,y1=1.185);hoopT(m,1.066,.024,.0062,go);[tubeT(m,lambda u:T_(q*lerp(.05,.95,u),1.045+.020*math.sin(u*pi)-.0*u,.032),8,lambda u:.0075*(1-.7*u),go) for q in(1,-1)];gem(m,onT(0,1.045,.034),.015,0x1a5ac8,0x9adcff)
    beltT(m,.795,.040,.036,cloth(0xf2f4f8));buckle(m,0,.795,.038,.019,go)
    for row,(y,rr,L,n) in enumerate(((.700,.200,.17,16),(.775,.186,.13,16))):
        for i in range(n):t=TAU*(i+.5*(row%2))/n;feather(m,frame(Sx(t,y,rr),V3(math.sin(t),.05,math.cos(t)))@RZ(pi)@RX(-.16),L,.032,FC[(i+row)%3],t=.003,n=5,hang=h_skirt(cl=.35,leg=.55))
    both2(lambda s,g:(dome(m,s,.108,.074,si,go,y=.016,out=.006),[feather(m,Matrix.Translation(onA(s,.040+.040*math.cos(a),.040-.004*k,.085*math.sin(a)))@RY(g*(pi/2)-a*g)@RX(1.15 if k%2 else 1.4),.135-.03*abs(a)/1.2,.026,FC[k%3],t=.003,n=5,hang=H_SH_(s)) for k,a in enumerate([lerp(-1.3,1.3,q/8) for q in range(9)])],limb(m,'fore'+s,[(.60,.010),(.605,.018),(.90,.016),(.905,.006)],wh,n=12)));return m.finish()
def a_mail_shire():
    m=Suit('a_mail_shire',neck=1);q_=cloth(0x9a7440,.78,1.16);gr=cloth(0x5a7a34);pl=met(0x8a9298,.7,1.2);st=cloth(0xe8d49a);lt=tone(0x5e3c22);coat(m,q_,d=.022,sd=.014,sk=(.78,.56,.182,.222),wav=.015,cuffv=.94);m.neck=1
    for k in range(11):          # quilted, with the plates showing at the slashes
        t=TAU*(k+.5)/11;seam(m,lambda y:T_(t,y,.0225),1.055,.80,7,.0044,cloth(0x6e5028),seg=5)
    for r in range(4):
        for k in range(11):t=TAU*k/11;y=1.020-.056*r;slab(m,[(-.014,-.017),(.014,-.017),(.014,.017),(-.014,.017)],-.002,.0025,pl,M=onT(t,y,.0225),bevel=.002);[m.tube([onT(t,y,.0235)@V3(-.020,dy,0),onT(t,y,.0235)@V3(.020,dy,0)],.0030,4,st) for dy in(-.0195,.0195)]
    seam(m,lambda y:T_(0,y,.028),1.06,.80,7,.0070,lt);[m.lathe([(.010,-.002),(.011,.003),(.006,.007),(0,.008)],9,met(0xc09a50),M=onT(0,y,.034)@RX(pi/2)) for y in(1.040,.985,.930,.875)]
    M=lambda q:onT(q*.40,1.03,.030);beltT(m,.795,.044,.034,lt);buckle(m,0,.795,.036,.022,met(0xb0905a));bandS(m,.575,.222,.026,gr,hang=h_skirt(cl=.25,leg=.55))
    m.loft([neckring(m,1.085,.160,.150),neckring(m,1.12,.148,.142),neckring(m,1.165,.118),neckring(m,1.185,.104),neckring(m,1.18,.090)],gr,caps=False,orient='T',angle=50,hang=lambda co:h_neck(co) if math.hypot(co.x,co.z)<.13 else (2,'spine','spine',0,0));m.loft([[V3(-.050,1.10,.150),V3(0,1.092,.166),V3(.050,1.10,.150)],[V3(-.030,1.04,.176),V3(0,1.034,.186),V3(.030,1.04,.176)],[V3(-.003,.990,.182),V3(0,.988,.186),V3(.003,.990,.182)]],gr,caps=False,closed=False,hang=lambda co:(2,'spine','spine',0,0),orient='T')
    def wheat(M,h):
        m.tube([M@V3(0,-h*.5,0),M@V3(0,h*.3,0)],.0030,4,st)
        for k in range(4):
            for q in(1,-1):ball(m,.0075,st,M=M@TR(q*.0085,h*(-.02+.12*k),.002)@RZ(-q*.45)@Matrix.Diagonal((.55,1.25,.5,1)),seg=6,rows=4)
        ball(m,.0075,st,M=M@TR(0,h*.48,.002)@Matrix.Diagonal((.55,1.3,.5,1)),seg=6,rows=4)
    for q in(1,-1):wheat(frame(Sx(q*.42,.67,.212),V3(math.sin(q*.42),.15,math.cos(q*.42)))@RZ(-q*.12),.090) if 0 else None
    both2(lambda s,g:(dome(m,s,.110,.068,lt,None,y=.020,out=.004),hoopL(m,'arm'+s,.02,.040,.0050,st) if 0 else None,[stud(m,Matrix.Translation(AT['arm'+s]+V3(g*.004,.020,0))@RZ(-g*.42)@TR(.102*math.sin(a),.012,.102*math.cos(a))@RY(a)@RX(pi/2),.0060,zone=None,paint=met(0xc09a50),seg=6,hang=H_SH_(s)) for a in[TAU*k/10 for k in range(10)]],[seam(m,lambda v:L_('arm'+s,t,v,.018),.12,.95,4,.0040,cloth(0x6e5028),seg=5,hang=h_limb('arm'+s)) for t in[TAU*k/7 for k in range(7)]],limb(m,'fore'+s,[(.70,.012),(.705,.022),(.92,.020),(.925,.008)],gr,n=12)));return m.finish()
def a_mail_elder():
    m=Suit('a_mail_elder',neck=1);ol=cloth(0x4a5a2c,.76,1.2);vn=tone(0x5a4228);LC=((0x5a7a2a,0xb8c858),(0x8a7a2a,0xe0c060),(0x4a6a2e,0x9ab850),(0xa06a2a,0xe8b058));coat(m,ol,d=.010,sk=(.78,.46,.176,.242),wav=.05,fold=7,cuffv=.94,bell=.010);m.neck=1;r=random.Random(3)
    for row in range(6):
        y=.842+.042*row;n=14
        for i in range(n):t=TAU*(i+.5*(row%2))/n;c=LC[(i*3+row*2)%4];leaf(m,onT(t,y,.018+.002*(row%2))@RZ(pi+r.uniform(-.10,.10))@RX(-.14),.078,.0300,*c,t=.004,n=5)
    yoke(m,1.068,.020,ol,neck=.100,ny=1.14)
    for ph in(0,pi):tubeT(m,lambda u:T_(ph+u*TAU,1.066+.010*math.sin(u*TAU*5+ph),.026),40,.0062,vn)
    [leaf(m,frame(V3(math.sin(a)*.120,1.110,math.cos(a)*.115),V3(math.sin(a),.8,math.cos(a)))@RX(-.35),.066,.021,*LC[k%4],hang=h_neck,t=.003) for k,a in enumerate([TAU*q/11 for q in range(11)])]
    tubeT(m,lambda u:T_(u*TAU,.795+.006*math.sin(u*TAU*3),.032),28,.0105,vn);leaf(m,onT(-.10,.795,.042,roll=1.2),.050,.018,*LC[1],t=.004);leaf(m,onT(.10,.795,.042,roll=-1.2),.050,.018,*LC[1],t=.004);ball(m,.013,met(0xc84a2a),M=Matrix.Translation(T_(0,.795,.046)))
    for row,(y,rr,L,n) in enumerate(((.700,.200,.14,15),(.775,.186,.12,15))):
        for i in range(n):t=TAU*(i+.5*(row%2))/n;leaf(m,frame(Sx(t,y,rr),V3(math.sin(t),.05,math.cos(t)))@RZ(pi+r.uniform(-.1,.1))@RX(-.16),L*r.uniform(.92,1.08),.036,*LC[(i*2+row)%4],hang=h_skirt(cl=.3,leg=.55),t=.004,n=5)
    both2(lambda s,g:([leaf(m,Matrix.Translation(onA(s,.030+.050*math.cos(a)*(1-.35*q),.052+.026*q-.012*abs(a),.078*math.sin(a)*(1-.35*q)))@RY(g*(pi/2)-a*g)@RX(1.35-.12*q),.105-.018*q,.034,*LC[(k+q)%4],hang=H_SH_(s),t=.004,n=5) for q in range(2) for k,a in enumerate([lerp(-1.35,1.35,z/(6-q)) for z in range(7-q)])],[tubeT(m,lambda u:L_('fore'+s,u*TAU*2.2,lerp(.40,.90,u),.024),22,.0050,vn,hang=h_limb('fore'+s))]));return m.finish()
def a_mail_fire():
    m=Suit('a_mail_fire',neck=1);ch=tone(0x3a3034,nz=.10);ob=lambda co,n,t:np.minimum(1,(srgb(0x2a2630) if t%4 else srgb(0x5a2a1e))*lerp(.7,1.9,sstep(.1,.95,n.y*.4+n.z*.5+n.x*.35)));ash=cloth(0xa89e98,.76,1.14);hot=lambda co,n,t:lerp(srgb(0xff5a1e),srgb(0xffc05a),sstep(-.3,.9,n.y+n.z*.4));H_(m,*CH_FULL);under(m,hot,.012);arming(m,0x3a3034)
    scalesT(m,1.05,.78,6,12,.017,ob,drop=1.34,lift_=.011,tip='sharp');yoke(m,1.062,.020,ch,neck=.100,ny=1.14);hoopT(m,1.060,.024,.0066,met(0xc07a3a))
    m.loft([neckring(m,1.075,.176,.166),neckring(m,1.11,.168,.158),neckring(m,1.155,.136,.132),neckring(m,1.190,.122),neckring(m,1.186,.100)],lambda co,n,t:ash(co,n,t)*(1+.05*math.sin(co.y*160+co.x*30)),caps=False,orient='T',angle=40,hang=lambda co:(2,'spine','spine',0,0));ribbon(m,[V3(.09,1.085,.150),V3(.105,1.02,.190),V3(.09,.95,.185),V3(.10,.89,.185)],.028,0xa89e98,hang=lambda co:(2,'spine','spine',0,0),t=.003)
    beltT(m,.795,.050,.036,ch);M=onT(0,.795,.040);slab(m,poly(6,.026,0),0,.007,met(0xc07a3a),M=M,bevel=.002);slab(m,poly(6,.016,0),.006,.010,hot,M=M,bevel=0,ao=0)
    skirt(m,[(.78,.178),(.66,.202),(.565,.216),(.56,.206)],hot,n=26,hang=H_TAS);scalesS(m,.775,.535,4,13,lambda y:lerp(.228,.188,(y-.535)/.24),ob,drop=1.34,lift_=.011)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.010),(1.02,.008)],ch,n=12);limb(m,'arm'+s,[(.05,.011),(.72,.011),(.725,.005)],hot,n=12);scalesL(m,'arm'+s,.02,.74,3,7,.015,ob,drop=1.34,lift_=.010);H=H_SH_(s);dome(m,s,.108,.066,ch,met(0xc07a3a),y=.022,out=.004)
        for k,a in enumerate((-1.0,-.35,.35,1.0)):crystal(m,Matrix.Translation(onA(s,.045+.030*math.cos(a),.062,.062*math.sin(a)))@RX(a*.55)@RZ(-g*.55),.017,.085-.014*abs(a),0x201c26,0x8a7a90,seg=5,hang=H)
    both2(f);return m.finish()
