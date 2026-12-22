from a_heavy2 import *
def a_cuirass_storm():
    m=Suit('a_cuirass_storm',neck=1);cu=met(0xc47a44,.72,1.22,.03);br=met(0xe0b050);cv=cloth(0xb8a47c,.78,1.08);ld=met(0x5e666e,.7,1.15);H_(m,H_CH,H_AR,H_FO)
    trunk(m,[(1.075,.010),(1.0,.012),(.92,.020),(.85,.022),(.79,.020)],cv);yoke(m,1.075,.010,cv,neck=.110,ny=1.12);both2(lambda s,g:(sleeve(m,s,[(0,.014),(.35,.018),(.7,.020),(1.0,.016)],cv),limb(m,'fore'+s,[(-.06,.016),(.3,.020),(.8,.014),(.90,.010)],cv,n=12),hoopL(m,'fore'+s,.88,.013,.0085,tone(0x3a3438),n=12),hoopL(m,'arm'+s,.62,.020,.0050,tone(0x8a7450))))
    H=lambda co:(2,'spine','spine',0,0)          # the corselet: one spun plate over both shoulders, bolted to a ring at the neck
    N=32;ring=lambda rx,rz,y,k=0:[V3(math.sin(TAU*j/N)*rx,y+k*abs(math.sin(TAU*j/N))**2,math.cos(TAU*j/N)*rz) for j in range(N)]
    R=[ring(.256,.214,.965,.075),ring(.266,.222,.972,.075),ring(.254,.214,1.035,.056),ring(.212,.186,1.098,.034),ring(.150,.142,1.130,.006),ring(.128,.126,1.150),ring(.128,.126,1.185),ring(.140,.138,1.186),ring(.140,.138,1.200),ring(.112,.110,1.200),ring(.110,.108,1.150)];m.loft(R,cu,caps=False,hang=H,angle=30,orient='T')
    m.tube(R[1]+[R[1][0]],.0085,6,br,caps=False,hang=H)
    for k in range(8):t=TAU*(k+.5)/8;m.lathe([(.013,-.006),(.013,.008),(.008,.010),(.008,.020),(0,.021)],6,br,M=TR(math.sin(t)*.134,1.200,math.cos(t)*.132),angle=20,hang=H)
    for k in range(12):t=TAU*(k+.5)/12;stud(m,frame(V3(math.sin(t)*.264,.985+.075*abs(math.sin(t))**2,math.cos(t)*.214),V3(math.sin(t),.2,math.cos(t)))@RX(pi/2),.0085,zone=None,paint=br,seg=6,hang=H)
    slab(m,crv([(-.052,-.036),(.052,-.036),(.060,.030),(0,.046),(-.060,.030)],3,True),-.012,.016,ld,M=onT(0,.905,.040),bevel=.004);m.tube([T_(-.12,1.0,.050),T_(-.10,.93,.058)],.0045,5,tone(0x4a3a2a));m.tube([T_(.12,1.0,.050),T_(.10,.93,.058)],.0045,5,tone(0x4a3a2a))
    beltT(m,.792,.044,.036,tone(0x4a3426));buckle(m,0,.792,.040,.022,br);[m.box((.052,.058,.030),ld,bevel=.007,segs=1,M=onT(t,.785,.052)) for t in(.62,-.62,1.25,-1.25,1.95,-1.95,2.6,-2.6)]
    skirt(m,[(.775,.182),(.66,.204),(.58,.212),(.575,.200)],cv,n=28,wav=.02);P=spline([V3(-.10,1.16,-.115),V3(-.20,1.16,-.16),V3(-.235,1.02,-.17),V3(-.20,.88,-.165),T_(pi+.7,.80,.05)],5);m.tube(P,.015,8,tone(0x3a3a40),angle=50,hang=H);[torus(m,.0155,.0032,br,M=Matrix.Translation(P[i])@(P[i+1]-P[i]).to_track_quat('Y','Z').to_matrix().to_4x4(),seg=9,s2=4,hang=H) for i in range(1,len(P)-1,3)]
    return m.finish()
def a_cuirass_under():
    m=Suit('a_cuirass_under',neck=1);p=met(0x4c5468,.66,1.26,.05);e=met(0x9aa6c4);D=base(m,p,ridge=.020,belly=.004,d=.024,dk=0x2e2c40);yoke(m,1.075,D(1.075),p,neck=.098,ny=1.138);gorget(m,p,e)
    for q in(1,-1):seam(m,lambda u:T_(q*lerp(.02,1.2,u),lerp(.86,1.05,u**.7),D(.95)(q*lerp(.02,1.2,u))+.002),0,1,8,.0055,e);seam(m,lambda u:T_(q*lerp(.02,1.2,u),lerp(.815,.93,u**.8),D(.86)(q*lerp(.02,1.2,u))+.002),0,1,8,.0050,e)
    for t,y,r_,h,roll,cc in((0,.985,.022,.060,0,(0x7a3ad8,0xe0b8ff)),(.16,.955,.015,.040,-.6,(0x3a7ad8,0xb8e8ff)),(-.16,.955,.015,.040,.6,(0x3a7ad8,0xb8e8ff)),(.10,1.015,.012,.030,-.35,(0x9a4ae0,0xf0d0ff)),(-.10,1.015,.012,.030,.35,(0x9a4ae0,0xf0d0ff))):crystal(m,onT(t,y,.034,roll=roll),r_,h,*cc)
    beltT(m,.792,.044,.038,tone(0x33304a));gem(m,onT(0,.792,.046),.018,0x5a2ab8,0xd8a8ff);fauld(m,.776,((.046,.192,.206),(.046,.206,.222),(.046,.220,.238)),p,e)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],tone(0x2e2c40),n=12);pauldron(m,s,((.030,-.024,.112,.130),(-.016,-.066,.122,.132)),p,e);M=dome(m,s,.116,.080,p,e,y=.012,out=.010);H=H_SH_(s)
        for x,z,r_,h,ax,az,cc in((.030,.0,.026,.135,0,-.25,(0x7a3ad8,0xe0b8ff)),(.062,.034,.019,.092,.35,-.65,(0x3a7ad8,0xb8e8ff)),(.052,-.042,.020,.100,-.4,-.45,(0x9a4ae0,0xf0d0ff)),(-.004,.040,.016,.070,.4,.05,(0x3a9ae0,0xc8f4ff)),(.090,-.004,.014,.060,0,-1.0,(0x9a4ae0,0xf0d0ff))):crystal(m,Matrix.Translation(onA(s,x,.070-.35*x,z))@RX(ax)@RZ(g*az),r_,h,*cc,hang=H)
    both2(f);return m.finish()
def a_cuirass_sands():
    m=Suit('a_cuirass_sands',neck=1);g_=met(0xe8b440,.74,1.18,.02);lp=met(0x2a4aa8,.7,1.2);tq=met(0x2fb0a8,.72,1.18);rd=met(0xb8402e,.75,1.15);wh=cloth(0xf2ead6,.84,1.06);H_(m,H_CH,[['arm',-9,.55]])
    under(m,g_,.008);scalesT(m,1.04,.79,6,13,.016,lambda co,n,t:np.minimum(1,(srgb(0xe8b440) if t%3 else srgb(0x2fa098))*lerp(.78,1.16,sstep(-.6,.8,n.y*.5+n.z*.4+n.x*.2))),lift_=.009)
    cols=(g_,lp,g_,tq,g_,rd,g_);Rr=[(.098,1.142),(.122,1.128),(.134,1.120),(.160,1.100),(.172,1.090),(.200,1.062),(.212,1.048),(.226,1.030)]          # the broad collar
    H=h_mix((lambda co:math.hypot(co.x,co.z)<.13,h_neck),(lambda co:True,lambda co:(2,'spine','spine',0,0)))
    for i in range(7):
        (r0,y0),(r1,y1)=Rr[i],Rr[i+1];f=lambda r,y,o:[V3(math.sin(TAU*j/36)*r*(1.0+.12*sstep(.1,.2,r)),y+o+.022*sstep(.13,.22,r)*abs(math.sin(TAU*j/36))**1.5,math.cos(TAU*j/36)*r*(1-.08*sstep(.1,.2,r))) for j in range(36)];m.loft([f(r0,y0,.010),f(r0,y0,.014 if i%2==0 else .011),f(r1,y1,.014 if i%2==0 else .011),f(r1,y1,.008)],cols[i],caps=False,hang=H,angle=30,orient='T')
        if i%2 and i>1:[slab(m,[(0,-.012),(.0065,0),(0,.012),(-.0065,0)],0,.004,g_,M=frame(V3(math.sin(t)*lerp(r0,r1,.5)*(1.0+.12*sstep(.1,.2,lerp(r0,r1,.5))),lerp(y0,y1,.5)+.013+.022*sstep(.13,.22,lerp(r0,r1,.5))*abs(math.sin(t))**1.5,math.cos(t)*lerp(r0,r1,.5)*(1-.08*sstep(.1,.2,lerp(r0,r1,.5)))),V3(math.sin(t),1.4,math.cos(t))),hang=H) for t in[TAU*k/(14+4*i) for k in range(14+4*i)]]
    M=onT(0,.935,.036);m.lathe([(.040,-.002),(.041,.004),(.034,.010),(0,.013)],18,met(0xe04a2a),M=M@RX(pi/2),angle=30);torus(m,.041,.0062,g_,M=M@TR(0,0,.004)@RX(pi/2),seg=18)
    for q in(1,-1):
        for k in range(3):slab(m,[(q*x,y) for x,y in((.040,-.004),(.140-.018*k,.022),(.146-.018*k,.010),(.122-.018*k,-.004),(.040,-.018))],-.001,.004,(lp,tq,g_)[k],M=onT(q*.02,.940-.015*k,.035)@RY(q*.42),bevel=.001)
    beltT(m,.792,.046,.034,g_);[slab(m,[(-.010,-.016),(.010,-.016),(.010,.016),(-.010,.016)],0,.004,(lp,tq,rd)[k%3],M=onT(TAU*k/18,.792,.034),bevel=.001) for k in range(18)]
    skirt(m,[(.776,.178),(.66,.206),(.52,.232),(.42,.246),(.418,.236)],wh,n=72,wav=.030,fold=24,angle=30);P=panel(m,-.34,.34,.778,.385,.194,.264,wh,g_,n=4,rows=6,t=.006,taper=-.12,hang=h_skirt(cl=.3,leg=.45),er=.0065)
    for k in range(6):y=.05+.16*k;m.loft([[P(u,v,.0025) for u in(.06,.5,.94)] for v in(y,y+.07)],(lp,rd,tq)[k%3],caps=False,closed=False,hang=h_skirt(cl=.3,leg=.45),orient='T')
    both2(lambda s,g:(sleeve(m,s,[(0,.010),(.3,.014),(.48,.020),(.485,.012)],wh,cap=True),hoopL(m,'arm'+s,.46,.018,.0066,g_),limb(m,'arm'+s,[(.60,.002),(.605,.009),(.74,.010),(.745,.002)],g_,n=14),gem(m,onL('arm'+s,pi/2*g,.67,.010),.013,0x1a3a9a,0x7ab8ff,hang=h_limb('arm'+s)) if 0 else None));return m.finish()
def a_cuirass_river():
    m=Suit('a_cuirass_river',neck=1);rd=met(0xb02a22,.70,1.18,.02);bk=met(0x2c2a34,.7,1.5);go=met(0xe0b048);la=hexc(0xf0e4c4);H_(m,*CH_FULL);under(m,bk,.006);arming(m,0x2c3a5a);skirt(m,[(.79,.172),(.66,.196),(.57,.206),(.568,.196)],cloth(0x2c3a5a),n=24)
    lamT(m,1.045,.79,5,16,.016,rd,la);trunk(m,[(1.076,.020),(1.070,.026),(1.045,.027),(1.040,.018)],bk);yoke(m,1.075,.014,cloth(0x2c3a5a),neck=.094,ny=1.142);collar(m,cloth(0xe8dcc0),r=.090,y0=1.11,y1=1.185,gap=.25,flare=.012)
    M=onT(0,.965,.036)@RX(pi/2);m.lathe([(.040,-.002),(.042,.006),(.036,.010),(.030,.008),(0,.009)],20,go,M=M,angle=30);[tubeT(m,lambda u:M@V3((.012+.014*u)*math.cos(a+2.2*u),.011,(.012+.014*u)*math.sin(a+2.2*u)),6,.0032,rd,ao=.2) for a in(0,TAU/3,2*TAU/3)]
    sash(m,.790,.056,.030,cloth(0x2c4a8a),knot=None);m.tube([T_(t,.79+.012*math.sin(t*3),.040) for t in[TAU*i/26 for i in range(27)]],.0072,6,la,caps=False);[tassel(m,T_(t,.775,.050),.055,0xe8c050,r=.0085) for t in(-.28,-.12)];ball(m,.017,la,M=Matrix.Translation(T_(-.2,.79,.046)))
    for c,w in((0,.36),(.92,.44),(-.92,.44),(1.95,.46),(-1.95,.46),(pi,.52)):lamS(m,c-w,c+w,.755,.545,4,5 if w>.4 else 4,.196,.238,rd,la);panel(m,c-w,c+w,.560,.528,.236,.244,go,None,n=5,rows=1,t=.008)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.012),(1.02,.010)],cloth(0x2c3a5a),n=12);H=H_SH_(s);A=AT['arm'+s]
        dome(m,s,.094,.060,bk,None,y=.022,out=.0)
        for r in range(4):          # the big hanging board
            yt=.070-.052*r;R=[]
            for y,o in((yt,.0),(yt-.004,.005),(yt-.030,.007),(yt-.056,.010),(yt-.060,.004),(yt-.058,-.003)):R.append([A+V3(g*(.086+.010*r+o+.022*(1-(q/6-1)**2)-(.003 if q%2==0 else 0)),y,(q/6-1)*(.118+.004*r)) for q in range(13)])
            m.loft(R,lambda co,nn,t,r=r:rd(co,nn,t),caps=False,closed=False,hang=H,angle=22,orient='arm'+s);m.loft([[c-V3(g*.006,0,0) for c in R[0]],[c-V3(g*.008,0,0) for c in R[4]]],bk,caps=False,closed=False,hang=H,orient='-arm'+s);[m.tube([A+V3(g*(.095+.010*r+.022*(1-(z/.118)**2)),yt-.012,z),A+V3(g*(.097+.010*r+.022*(1-(z/.118)**2)),yt-.034,z)],.0045,4,la,hang=H,ao=.3) for z in(-.085,-.045,0,.045,.085)]
        R=[A+V3(g*(.087+.024*(1-(q/6-1)**2)),.074,(q/6-1)*.122) for q in range(13)];m.tube(R,.0085,6,go,hang=H,squash=.8)
    both2(f);return m.finish()
bone=lambda co,n,t:srgb(0xe6dcc0)*lerp(.70,1.10,sstep(-.7,.8,n.y*.5+n.z*.4+n.x*.2))*(1+.05*noise(co,30))
def a_cuirass_godbones():
    m=Suit('a_cuirass_godbones',neck=1);lt=tone(0x6a4630);ch=tone(0x8a7a64);H_(m,*CH_FULL);D=lambda y:(lambda t:.018)
    under(m,lt,.016);yoke(m,1.075,.016,lt,neck=.098,ny=1.14);arming(m,0x5a3c2a)
    for k in range(6):
        y=1.040-.045*k
        for q in(1,-1):tubeT(m,lambda u:T_(q*lerp(.16,3.04,u),y+.030*math.sin(pi*u*.9)-.020*(1-u)**3,.028+.004*math.sin(pi*u)),14,lambda u:.0155*(1-.45*(1-u)**3)*(1-.10*k/6),bone,squash=1.2)
    for k in range(5):m.box((.040-.003*k,.040,.024),bone,bevel=.008,segs=2,M=onT(0,1.035-.043*k,.030));m.lathe([(.018,-.018),(.022,-.010),(.020,.010),(.016,.018)],8,bone,M=Matrix.Translation(T_(pi,1.03-.045*k,.030)));spike(m,frame(T_(pi,1.03-.045*k,.036),V3(0,.3,-1))@RX(pi/2),.013,.055,bone,seg=6)
    beltT(m,.790,.046,.036,tone(0x4a3020));spiral(m,onT(0,.792,.044),.030,2.2,.013,lambda co,n,t:lerp(srgb(0xc07a4a),srgb(0xf4e0b8),.5+.5*math.sin(t*1.3)));skirt(m,[(.776,.178),(.66,.204),(.60,.214),(.598,.204)],lt,n=26)
    for i,t in enumerate((.42,-.42,1.05,-1.05,1.7,-1.7,2.4,-2.4,pi)):          # long flat bones on thongs
        P=[Sx(t,y,r) for y,r in((.765,.196),(.66,.216),(.545-.02*(i%2),.236))];m.tube(P,lambda u:.017+.009*abs(2*u-1)**3,8,bone,squash=.55,hang=H_TAS,angle=50)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],lt,n=12);H=H_SH_(s);dome(m,s,.112,.078,ch,None,y=.006,out=.006)
        if g>0:spiral(m,Matrix.Translation(onA(s,.052,.036,0))@RY(pi/2)@RX(-.5),.074,2.6,.034,lambda co,n,t:lerp(srgb(0xb06a3e),srgb(0xf0d8a8),.5+.5*math.sin(t*.9)),seg=9,n=40,hang=H)
        else:[tubeT(m,lambda u:onA(s,.034+.092*math.sin(lerp(.05,1.55,u)),.080*math.cos(lerp(.05,1.55,u))+.012,z+.0*u),7,lambda u:.0165*(1-.5*u),bone,hang=H) for z in(-.082,-.042,0,.042,.082)]
        for k,(a,z) in enumerate(((.35,.0),(.95,.030),(.95,-.034))):spike(m,Matrix.Translation(onA(s,.050+.06*math.sin(a),.060+.030*math.cos(a),z))@RZ(-g*a),.017,.075-.012*k,bone,seg=7,hang=H,bend=0) if g<0 else None
    both2(f);return m.finish()
def a_cuirass_giant():
    m=Suit('a_cuirass_giant',neck=1);pw=met(0xa6a8a6,.70,1.20,.03);dk=met(0x6c6e70,.7,1.1);rp=grain(0x9a7a4a,0xc8a868,400);lt=tone(0x5e3e28);H_(m,*CH_FULL);RR=lambda y:.222+.018*sstep(1.08,.79,y);D=lambda y:(lambda t:max(.016,RR(y)*(1-.10*abs(math.cos(t)))-Rt(t,y)))
    trunk(m,[(y,D(y)) for y in(1.075,1.0,.92,.86,.80)]+[(.795,lambda t:D(.8)(t)+.010),(.778,lambda t:D(.8)(t)+.012),(.772,lambda t:D(.8)(t)+.002)],pw,n=32,angle=26);yoke(m,1.075,D(1.075),lt,neck=.100,ny=1.14);arming(m,0x5a4030)
    for r in range(5):          # a giant's thimble: rows of dimples
        for k in range(20):t=TAU*(k+.5*(r%2))/20;y=1.045-.046*r;m.lathe([(.0125,.0),(.0105,.0025),(.006,-.0002),(0,-.001)],7,lambda co,n,tt:srgb(0x787a7c)*lerp(.8,1.3,sstep(-.5,.8,-n.y)),M=onT(t,y,D(y)(t)+.0008)@RX(pi/2),ao=.2,angle=50)
    hoopT(m,1.074,lambda t:D(1.075)(t),.0075,pw)
    for q in(1,-1):P=spline([T_(q*.50,.99,.075),T_(q*.52,1.075,.058),V3(q*.125,1.17,.0),T_(pi-q*.52,1.075,.058),T_(pi-q*.50,.99,.075)],4);m.tube(P,.013,7,rp,angle=50);ball(m,.019,rp,M=Matrix.Translation(P[0]),seg=8,rows=6)
    skirt(m,[(.775,.215),(.66,.226),(.56,.236),(.555,.224)],lt,n=26,wav=.02);[seam(m,lambda u:Sx(t,lerp(.755,.575,u),lerp(.219,.238,u)),0,1,3,.0046,rp,hang=H_TAS) for t in[TAU*k/11 for k in range(11)]]
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.010),(1.02,.008)],lt,n=12);H=H_SH_(s);M=Matrix.Translation(AT['arm'+s]+V3(g*.028,.004,0))@RZ(-g*.62)          # a spoon's bowl over each shoulder
        O=[(math.sin(a)*(.098 if math.cos(a)<0 else .098),math.cos(a)*(.128 if math.cos(a)>0 else .118)) for a in[TAU*j/20 for j in range(20)]];R=[[M@V3(x*q,h,z*q) for x,z in O] for q,h in((.93,.000),(1.0,-.002),(1.0,.006),(.86,.040),(.60,.066),(.30,.079),(.05,.082))];m.loft(R,pw,caps=True,hang=H,angle=40)
        for z,t in((.050,0),(-.050,0)):m.tube([M@V3(-g*.095,.012,z),M@V3(0,.076,z*.8),M@V3(g*.100,.004,z)],.0085,6,rp,hang=H)
    both2(f);return m.finish()
def a_cuirass_bright():
    m=Suit('a_cuirass_bright',neck=1);b=met(0xd49a4a,.70,1.22,.02);hi=met(0xf0c070);wh=cloth(0xf4eedc,.84,1.06);bl=met(0x2f7ac0,.75,1.15);H_(m,H_CH,[['arm',-9,.45]])
    pec=lambda t,y:.016*gau(abs(wr(t)),.42,.34)*gau(y,.995,.048)+.010*gau(abs(wr(t)),.20,.14)*(gau(y,.915,.022)+gau(y,.868,.022)+gau(y,.825,.020))-.004*gau(wr(t),0,.05)
    ys=[1.075,1.045,1.02,.995,.97,.945,.93,.915,.892,.868,.846,.825,.80,.785];trunk(m,[(y,(lambda t,y=y:.020+pec(t,y))) for y in ys],b,n=44,angle=60);yoke(m,1.075,lambda t:.020+pec(t,1.075),b,neck=.106,ny=1.132)
    tubeT(m,lambda u:T_(lerp(-.80,.80,u),.955-.020*math.cos(lerp(-.80,.80,u)*3.9)*(1),.026+pec(lerp(-.8,.8,u),.955)),16,.0036,met(0x8a5a26),ao=.2)
    hoopT(m,1.066,.024,.0062,hi)
    for k in range(13):t=TAU*k/13;tubeT(m,lambda u:T_(t+u*TAU/13*.95,.800+.012*math.sin(u*TAU)+.004,.027),7,.0044,bl,ao=.2)          # a wave round the hem
    beltT(m,.782,.022,.030,hi);skirt(m,[(.776,.176),(.66,.202),(.60,.212),(.598,.204)],wh,n=30,wav=.03,fold=10)
    pteruges(m,.772,.600,18,.186,.218,wh,met(0xe0b050),gap=.10);pteruges(m,.772,.690,18,.194,.212,bl,None,gap=.18,a0=pi/18,rows=2)
    M=onT(0,1.035,.036);gem(m,M,.013,0x1a5aa8,0x8ad8ff);[tubeT(m,lambda u:T_(q*lerp(.10,.95,u),1.035+.014*math.sin(u*pi*2.2),.034+pec(q*lerp(.10,.95,u),1.035)*.9),9,lambda u:.0062*(1-.6*u),hi) for q in(1,-1)]
    sleeveflaps(m,7,-.02,.42,.022,wh,met(0xe0b050));both2(lambda s,g:(sleeve(m,s,[(0,.010),(.25,.012),(.36,.012),(.365,.004)],wh),dome(m,s,.094,.060,b,hi,y=.020,out=.0),stud(m,Matrix.Translation(onA(s,.030,.080,0))@RZ(-g*.42),.012,zone=None,paint=bl,hang=H_SH_(s))));return m.finish()
def a_cuirass_dream():
    m=Suit('a_cuirass_dream',neck=1);p=met(0xc8d4ee,.74,1.12,.02);e=met(0xf2e2a0);nt=cloth(0x2c2f6a,.75,1.25);D=base(m,p,ridge=.004,belly=.006,d=.022,dk=0x2a2c58);yoke(m,1.075,D(1.075),p,neck=.098,ny=1.138);gorget(m,p,e,y1=1.20,flare=.018)
    slab(m,[(x,y) for x,y in crescent(.082,.40)],-.002,.008,e,M=onT(0,.965,.032),bevel=.002);[starp(m,onT(t,y,.031),r_,e) for t,y,r_ in((0,.990,.018),(.52,1.02,.014),(-.52,1.02,.014),(.66,.93,.011),(-.66,.93,.011),(.45,.855,.012),(-.45,.855,.012),(0,.845,.012))]
    for k in range(3):tubeT(m,lambda u:T_(lerp(-.95+.12*k,.95-.12*k,u),1.05-.0*k-.030*k-.085*math.sin(pi*u),.030),12,.0024,e,ao=.2)
    beltT(m,.792,.038,.034,tone(0x3a3c7a));slab(m,crescent(.026,.42),0,.007,e,M=onT(0,.796,.036),bevel=.0015);skirt(m,[(.776,.178),(.66,.206),(.54,.232),(.44,.250),(.438,.240)],nt,n=36,wav=.05,fold=9)
    starsS(m,[(t,y,lerp(.206,.250,(.66-y)/.22)+.004) for t,y in((0,.62),(.12,.50),(-.2,.55),(.45,.49),(-.5,.47),(1.15,.60),(-1.15,.55),(1.5,.48),(-1.6,.60),(2.0,.55),(-2.1,.49),(2.6,.60),(-2.6,.56),(3.1,.50))],.010,e)
    for q in(1,-1):
        for k in range(3):panel(m,q*.66-.44+.04*k,q*.66+.44-.04*k,.768-.050*k,.690-.052*k,.196+.013*k,.212+.013*k,p,e,n=6,rows=2,tip=.026,t=.006)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],tone(0x2a2c58),n=12);H=H_SH_(s);dome(m,s,.108,.074,p,e,y=.012,out=.006)
        for k in range(3):          # crescents fanned over the shoulder
            M=Matrix.Translation(onA(s,.060+.030*k,.046-.030*k,0))@RZ(-g*(.55+.38*k))@RX(pi/2);slab(m,[(x*(1.0),y) for x,y in crescent(.128-.004*k,.34,a=2.0)] if g>0 else [(x,y) for x,y in crescent(.128-.004*k,.34,a=2.0)],-.004,.004,p if k%2 else e,M=M@RZ(pi/2 if g>0 else -pi/2),bevel=.0015,hang=H)
    both2(f);return m.finish()
def bark(a=0x6a4a30,b=0xa07a50,f=46): A,B=srgb(a),srgb(b);return lambda co,n,t:np.minimum(1,lerp(A,B,.5+.5*math.sin(math.atan2(co.x,co.z)*f+4*noise(Vector((co.x*2,co.y*.6,co.z*2)),9)))*lerp(.78,1.14,sstep(-.6,.8,n.y*.4+n.z*.4+n.x*.2)))
def a_cuirass_elder():
    m=Suit('a_cuirass_elder',neck=1);bk=bark();vn=tone(0x4a6a2e);mo=hexc(0x7a9a3e);D=base(m,bk,ridge=.010,belly=.008,d=.026,dk=0x4a3a28);yoke(m,1.075,D(1.075),bk,neck=.100,ny=1.138)
    for t,y0,y1 in((.30,1.05,.82),(-.34,1.04,.84),(.78,1.05,.86),(-.80,1.05,.82),(2.5,1.05,.82),(-2.5,1.04,.84),(pi,1.05,.8)):tubeT(m,lambda u:T_(t+.06*math.sin(u*7+t),lerp(y0,y1,u),D(.95)(t)+.002),7,lambda u:.0080*(1-.3*u),bark(0x5a3e28,0x8a6640,30))
    for ph,y0 in((0,.92),(1.9,.98)):tubeT(m,lambda u:T_(ph+u*TAU*.8,y0-.10*u+.012*math.sin(u*19),.040),26,.0062,vn);[leaf(m,onT(ph+u*TAU*.8,y0-.10*u,.044,roll=(1 if i%2 else -1)*1.3)@RX(-.35),.034,.011,0x3e6a28,0x8ab848) for i,u in enumerate((.05,.16,.27,.38,.5,.62,.74,.86,.96))]
    m.loft([neckring(m,1.11,.128),neckring(m,1.135,.126),neckring(m,1.165,.108),neckring(m,1.17,.096)],mo,caps=False,hang=h_neck,angle=30,orient='T');[leaf(m,frame(V3(math.sin(a)*.115,1.150,math.cos(a)*.110),V3(math.sin(a),.4,math.cos(a)))@RX(-.5),.058,.017,0x3e6a28,0x9ac850,hang=h_neck) for a in[TAU*k/12 for k in range(12)]]
    tubeT(m,lambda u:T_(u*TAU,.794+.006*math.sin(u*TAU*4),.038),30,.0120,bark(0x5a3e28,0x8a6640,30));skirt(m,[(.780,.178),(.66,.204),(.60,.212),(.598,.204)],tone(0x4a3a28),n=26)
    r=random.Random(7)
    for row,(y,rr,L,n) in enumerate(((.665,.206,.13,15),(.725,.198,.12,15),(.782,.190,.115,14))):
        for i in range(n):t=TAU*(i+.5*(row%2))/n;leaf(m,frame(Sx(t,y,rr),V3(math.sin(t),0,math.cos(t)))@RZ(pi+r.uniform(-.12,.12))@RX(-.16),L*r.uniform(.9,1.1),.036,(0x3a6426,0x4a7a2c,0x5e8a30)[(i+row)%3],(0x7aaa3e,0x9ac24e,0x8ab444)[(i+row)%3],hang=H_TAS)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],tone(0x4a3a28),n=12);H=H_SH_(s);pauldron(m,s,((.040,-.020,.110,.130),(-.010,-.064,.124,.134)),bk,None);dome(m,s,.112,.080,bk,None,y=.016,out=.006)
        for i in range(9):a=lerp(-1.5,1.5,i/8);leaf(m,Matrix.Translation(onA(s,.060+.045*math.cos(a),.066-.010*abs(a),.085*math.sin(a)))@RY(g*(pi/2)-a*g*1.0)@RX(1.9),.085,.027,(0x3a6426,0x4a7a2c)[i%2],(0x8ab848,0x9ac850)[i%2],hang=H)
        P=[onA(s,.020,.075,-.01),onA(s,.030,.120,-.02),onA(s,.055,.155,-.012)];m.tube(P,lambda u:.013*(1-.55*u),7,bark(0x5a3e28,0x8a6640,30),hang=H);m.tube([P[1],onA(s,.004,.150,.012)],lambda u:.008*(1-.5*u),6,bark(0x5a3e28,0x8a6640,30),hang=H);[leaf(m,Matrix.Translation(q)@RZ(g*z),.040,.013,0x4a7a2c,0xa2cc58,hang=H) for q,z in((P[2],-.5),(P[2],.5),(onA(s,.004,.150,.012),.6))]
    both2(f);return m.finish()
def a_cuirass_lamp():
    m=Suit('a_cuirass_lamp',neck=1);p=met(0xf0e8d6,.78,1.06,.015);e=met(0xe8b440);cl=cloth(0xf6efdc,.84,1.06);am=cloth(0xe0902a);D=base(m,p,ridge=.010,belly=.010,d=.022,dk=0x6a5040);yoke(m,1.075,D(1.075),p,neck=.098,ny=1.138);gorget(m,p,e,y1=1.20,flare=.018)
    M=onT(0,.945,.036);O=crv([(0,.080),(.016,.048),(.036,.022),(.034,-.012),(.016,-.034),(0,-.038)],4);slab(m,symm(O),0,.006,e,M=M,bevel=.0015);O=crv([(0,.040),(.010,.018),(.018,.002),(.014,-.016),(0,-.022)],4);slab(m,symm(O),.005,.009,hexc(0xfff0b0),M=M,bevel=.001,ao=0);[tubeT(m,lambda u:M@V3(math.sin(a)*lerp(.052,.074 if i%2 else .086,u),math.cos(a)*lerp(.052,.074 if i%2 else .086,u)+.004,.003),1,.0036,e) for i,a in enumerate([TAU*k/12+TAU/24 for k in range(12)]) if abs(a)>.3]
    hoopT(m,1.066,lambda t:D(1.066)(t)+.002,.0060,e);beltT(m,.794,.040,.034,am);buckle(m,0,.794,.036,.020,e);mailskirt(m,.79,.60,.176,.220,0xb89a5a,0xe0c88a);panel(m,-.40,.40,.775,.36,.196,.262,cl,e,n=6,rows=6,t=.006,hang=h_skirt(cl=.4,leg=.45),er=.006);panel(m,pi-.40,pi+.40,.775,.36,.196,.262,cl,e,n=6,rows=6,t=.006,hang=h_skirt(cl=.4,leg=.45),er=.006)
    O=crv([(0,.050),(.010,.028),(.022,.012),(.021,-.008),(.010,-.020),(0,-.023)],4);slab(m,symm(O),.0,.004,am,M=frame(Sx(0,.52,.246),V3(0,.1,1)),bevel=.001,hang=h_skirt(cl=.4,leg=.45));[panel(m,q*1.0-.40,q*1.0+.40,.768,.585,.200,.234,p,e,n=5,tip=.030) for q in(1,-1)]
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],tone(0x6a5040),n=12);pauldron(m,s,((.040,-.018,.112,.134),(-.010,-.060,.124,.134)),p,e);M=dome(m,s,.118,.090,p,e,y=.016,out=.010);H=H_SH_(s)
        for a in(-.9,0,.9):tubeT(m,lambda u:M@V3(g*.118*math.sin(lerp(.15,1.45,u))*math.cos(a),.090*math.cos(lerp(.15,1.45,u))+.002,.118*math.sin(lerp(.15,1.45,u))*math.sin(a)),7,.0045,e,hang=H)
        flame(m,M@TR(0,.086,0),.017,.060,(0xff8a2a,0xffc04a,0xfff0b0),seg=8) if 0 else ball(m,.016,e,M=M@TR(0,.092,0),seg=9,rows=6,hang=H)
    both2(f);return m.finish()
