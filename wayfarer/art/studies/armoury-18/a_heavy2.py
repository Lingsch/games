from suitx import *
G_=lambda:met(0xd8b050)
def base(m,p,e=None,dk=0x4a3c38,**k): D=cuirass(m,p,**k);H_(m,*CH_FULL);arming(m,dk);return D
def a_cuirass_steel():
    m=Suit('a_cuirass_steel',neck=1);p=met(0xaebccb,.74,1.12,.02);e=met(0xe6c060);D=base(m,p,ridge=.018,belly=.012,d=.022,dk=0x3a4058);yoke(m,1.075,D(1.075),p,neck=.098,ny=1.135);gorget(m,p,e,y1=1.195,flare=.016)
    for q in(0,.22,-.22,.5,-.5,.82,-.82,2.5,-2.5,pi):seam(m,lambda u:T_(q*lerp(.55,1.28,u) if q<pi else pi,lerp(.83,1.035,u),D(lerp(.83,1.035,u))(q)+.001),0,1,8,.0050 if q else .0070,met(0xd6e0ea))
    hoopT(m,1.062,lambda t:D(1.062)(t)+.002,.0062,e);mailskirt(m,.80,.60,.176,.222,0x4a5668,0x8492a0);beltT(m,.798,.040,.036,tone(0x2e3a5c));buckle(m,0,.798,.038,.021,e)
    fauld(m,.780,((.044,.190,.202),(.044,.202,.214)),p,e)
    for q in(1,-1):panel(m,q*.62-.42,q*.62+.42,.700,.540,.216,.232,p,e,n=6,tip=.030,bow=.010);seam(m,lambda u:Sx(q*.62,lerp(.69,.53,u),lerp(.227,.243,u)),0,1,5,.0050,met(0xd6e0ea),hang=H_TAS)
    both2(lambda s,g:(mail_sleeve(m,s,.12,.95,0x4a5668,0x8492a0),pauldron(m,s,((.036,-.014,.114,.134),(-.006,-.054,.122,.130),(-.046,-.090,.116,.122)),p,e),dome(m,s,.122,.092,p,e,y=.016,out=.010),m.tube([Matrix.Translation(AT['arm'+s]+V3(g*.010,.016,0))@RZ(-g*.42)@V3(0,.092*math.sin(a)+.003,.122*math.cos(a)) for a in[lerp(.15,pi-.15,i/12) for i in range(13)]],.0085,6,met(0xd6e0ea),squash=1.5,angle=60,hang=H_SH_(s))))
    return m.finish()
def tower(m,M,s,p): slab(m,[(-.30*s,-.5*s),(.30*s,-.5*s),(.24*s,.18*s),(.34*s,.24*s),(.34*s,.5*s),(.18*s,.5*s),(.18*s,.38*s),(.07*s,.38*s),(.07*s,.5*s),(-.07*s,.5*s),(-.07*s,.38*s),(-.18*s,.38*s),(-.18*s,.5*s),(-.34*s,.5*s),(-.34*s,.24*s),(-.24*s,.18*s)],0,.005,p,M=M,bevel=.001)
def tabard(m,p,trim,a=.82,hem=.42,d=.026,li=None,r1=.236,top=1.075):
    yoke(m,1.060,d,p,neck=.100,ny=1.140)
    for c in(0,pi):
        trunk(m,[(1.062,d),(1.0,d+.002),(.93,d+.002),(.86,d+.002),(.80,d)],p,n=14,a0=c-a,a1=c+a);P=panel(m,c-a*.92,c+a*.92,.79,hem,.176,r1,p,trim,n=10,rows=5,t=.006,hang=h_skirt(cl=.35,leg=.5),er=.0055)
        for q in(1,-1):seam(m,lambda y:T_(c+q*a,y,d+.001),1.06,.80,7,.0055,trim)
def a_tabard_watch():
    m=Suit('a_tabard_watch',neck=1);H_(m,*CH_FULL);bl=cloth(0x3a62a8,.80,1.12);w=met(0xe8dcc0);mailtrunk(m,1.07,.76,.014);mailskirt(m,.80,.52,.176,.226,rows=5);arming(m,0x4a4a58);tabard(m,bl,w)
    tower(m,onT(0,.945,.030),.115,w);beltT(m,.795,.046,.036,tone(0x5a3522));buckle(m,0,.795,.040,.022,met(0xc8a050));collar(m,tone(0x4e5a66),r=.094,y0=1.11,y1=1.19,gap=0,trim=None)
    both2(lambda s,g:(mail_sleeve(m,s,.02,1.0),limb(m,'arm'+s,[(-.10,.016),(.02,.020),(.22,.022),(.40,.026),(.41,.018)],bl,n=14),hoopL(m,'arm'+s,.40,.025,.0055,w)));
    m.box((.050,.055,.036),tone(0x6a4228),bevel=.006,segs=1,M=onT(-1.35,.765,.052));return m.finish()
def temper(co,n,t): u=sstep(-.35,.75,n.y*.6+n.z*.35+.25*noise(co,11));a,b,c=srgb(0x4a4c62),srgb(0x6a5a8a),srgb(0xc89a5a);return np.minimum(1,(lerp(a,b,u*2) if u<.5 else lerp(b,c,(u-.5)*1.1))*(.9+.2*sstep(-.6,.8,n.y)))
def a_cuirass_kiln():
    m=Suit('a_cuirass_kiln',neck=1);p=met(0x565a70,.70,1.22,.03);e=met(0xb88a50);hot=hexc(0xff8a34);D=base(m,p,ridge=.004,belly=.014,d=.026,dk=0x33303c);yoke(m,1.075,D(1.075),p,neck=.100,ny=1.138);gorget(m,p,e,y1=1.20,flare=.020)
    for i,(y0,y1) in enumerate(((.945,.885),(.900,.840),(.855,.795))):trunk(m,[(y0,.028),(y0-.004,.036),((y0+y1)/2,.041),(y1+.004,.045),(y1,.036)],temper,n=28,angle=24)
    for k in range(3):M=onT(0,1.045-.032*k,.041);slab(m,[(-.046+.006*k,-.007),(.046-.006*k,-.007),(.046-.006*k,.007),(-.046+.006*k,.007)],-.004,.0035,hot,M=M,bevel=0,ao=0);m.tube([M@V3(x,y,.003) for x,y in((-.050,-.010),(.050,-.010),(.050,.010),(-.050,.010),(-.050,-.010))],.0036,5,e,angle=40)
    beltT(m,.792,.040,.038,tone(0x2c2430));buckle(m,0,.792,.040,.022,e);y=fauld(m,.776,((.050,.194,.212),(.050,.210,.228),(.046,.226,.242)),temper,e)
    both2(lambda s,g:(limb(m,'arm'+s,[(-.05,.008),(.3,.008),(1.02,.008)],tone(0x33303c),n=12),pauldron(m,s,((.074,.022,.056,.132),(.026,-.022,.126,.146),(-.016,-.066,.136,.150),(-.058,-.106,.134,.142)),temper,e),dome(m,s,.080,.052,p,None,y=.062,out=.0),hoopL(m,'arm'+s,.86,.012,.0060,e)));return m.finish()
def stone(h,k=.16): c=srgb(h);return lambda co,n,t:np.minimum(1,c*lerp(.72,1.30,sstep(-.7,.9,n.y*.5+n.z*.4+n.x*.2))*(1+k*noise(co,34)))
def lavaline(m,P,r=.0050,**k): m.tube(P,r,5,lambda co,n,t:lerp(srgb(0xff5a1e),srgb(0xffc05a),sstep(.2,.9,n.z*.6+n.y*.4)),angle=60,ao=0,**k)
def a_basaltplate():
    m=Suit('a_basaltplate',neck=1);p=stone(0x46434e);q_=stone(0x5a5664);H_(m,*CH_FULL);D=lambda y:(lambda t:.030+.010*gau(y,.92,.10)*max(0,math.cos(t)))
    trunk(m,[(1.075,D(1.075)),(.985,D(.985)),(.90,D(.9)),(.80,D(.8))],p,n=12,angle=2);yoke(m,1.075,D(1.075),p,neck=.104,ny=1.140,n=12,angle=2);gorget(m,q_,None,y1=1.20,n=10,flare=.02);both2(lambda s,g:limb(m,'fore'+s,[(-.08,.008),(.5,.010),(.52,.002)],p,n=8,angle=2))
    for pts in(((-.10,1.05),(.05,.99),(-.04,.94),(.10,.88),(.02,.81)),((.05,.99),(.45,1.0),(.62,1.05)),((-.04,.94),(-.40,.92),(-.62,.86),(-.80,.88)),((.10,.88),(.50,.86),(.66,.81)),((3.0,1.05),(3.25,.97),(3.05,.90),(3.3,.82)),((3.25,.97),(2.7,.95))):lavaline(m,[T_(t,y,D(y)(t)+.002) for t,y in pts])
    skirt(m,[(.79,.176),(.68,.200),(.585,.214),(.58,.204)],p,n=14,angle=5,hang=H_TAS)
    for i in range(12):t=TAU*i/12;L=.12+.07*((i*5)%3)/2;P=[Sx(t+TAU/14*a,y,rr) for a in(-.5,.5) for y,rr in((.80,.19),)];panel(m,t-TAU/26,t+TAU/26,.80,.80-L,.190,.222,p if i%2 else q_,None,n=2,rows=2,t=.030,tip=.014,angle=5)
    def sh(s,g):
        limb(m,'arm'+s,[(-.05,.012),(.5,.012),(1.0,.014),(1.02,.004)],p,n=8,angle=2);H=H_SH_(s)
        for i,(x,z,h,rr) in enumerate(((.02,0,.120,.052),(.085,.030,.075,.046),(.078,-.050,.090,.048),(.020,.075,.082,.044),(.005,-.082,.064,.042),(.125,-.012,.040,.040),(-.040,.010,.095,.036))):
            B=onA(s,x,-.050-.02*(i%2),z);R=[[B+V3(rr*math.cos(a)*q,yy,rr*math.sin(a)*q) for a in[TAU*j/6+.3 for j in range(6)]] for yy,q in((0,.96),(h+.050,1.0),(h+.060,.90))];m.loft(R,q_ if i%2 else p,hang=H,angle=5)
        lavaline(m,[onA(s,.050,-.03,.062),onA(s,.056,.02,.060),onA(s,.050,.058,.044)],hang=H);lavaline(m,[onA(s,.112,-.05,.030),onA(s,.120,-.005,.026)],hang=H);lavaline(m,[onA(s,.05,-.02,-.066),onA(s,.045,.05,-.055)],hang=H)
    both2(sh);return m.finish()
def a_cuirass_empire():
    m=Suit('a_cuirass_empire',neck=1);p=met(0xb0b6bc,.74,1.14,.03);b=met(0xd09a3a);red=cloth(0xa8302a);H_(m,*CH_FULL);under(m,red,.012);yoke(m,1.075,.012,red,neck=.096,ny=1.14)
    for i in range(6):y1=1.030-.041*i;trunk(m,[(y1+.004,.016),(y1,.024),(y1-.022,.029+.004*(i in(2,3))),(y1-.044,.026),(y1-.046,.018)],p,n=30,angle=24)
    for i in range(6):
        y=1.008-.041*i
        for q in(1,-1):M=onT(q*.10,y,.032);m.box((.026,.020,.006),b,bevel=.002,segs=1,M=M)
        m.tube([T_(-.07,y,.037),T_(.07,y,.037)],.0038,5,tone(0x5a3522));stud(m,onT(pi-.14,y,.030)@RX(pi/2),.0055,zone=None,paint=b);stud(m,onT(pi+.14,y,.030)@RX(pi/2),.0055,zone=None,paint=b)
    beltT(m,.788,.040,.030,tone(0x4a2a1c));[m.box((.030,.028,.007),b,bevel=.002,segs=1,M=onT(t,.788,.033)) for t in(-.9,-.6,-.3,0,.3,.6,.9,1.5,-1.5,2.2,-2.2,2.8,-2.8)]
    skirt(m,[(.78,.172),(.66,.200),(.54,.228),(.538,.218)],red,n=36,wav=.05,fold=12);pteruges(m,.775,.625,16,.184,.216,tone(0x6a3a26),b)
    for q in(-.20,0,.20):panel(m,q-.075,q+.075,.77,.555,.198,.240,tone(0x4a2a1c),None,n=2,rows=4,t=.005,tip=.008);[stud(m,frame(Sx(q,y,lerp(.198,.240,(.77-y)/.215)+.001),V3(math.sin(q),0,math.cos(q)))@RX(pi/2),.0066,zone=None,paint=b,seg=6,hang=H_TAS) for y in(.735,.700,.665,.630,.595)]
    ribbon(m,[T_(-.5,1.105,.022),T_(-.15,1.06,.034),T_(.03,1.02,.038),T_(.06,.965,.036)],.026,0xb8382e);ribbon(m,[T_(.5,1.105,.022),T_(.15,1.062,.036),T_(-.02,1.022,.042),T_(-.06,.975,.036)],.024,0xc8463a)
    m.loft([neckring(m,1.115,.120),neckring(m,1.145,.122),neckring(m,1.172,.104),neckring(m,1.166,.090)],red,caps=False,hang=h_neck,angle=50,orient='T')
    def f(s,g):
        sleeve(m,s,[(0,.012),(.4,.018),(.72,.030),(.74,.022)],red);pauldron(m,s,((.088,.044,.050,.106),(.050,.006,.100,.126),(.010,-.034,.120,.134),(-.030,-.072,.128,.132)),p,None);[stud(m,TR(*onA(s,x,y,0))@RZ(-g*pi/2),.0075,zone=None,paint=b,hang=H_SH_(s)) for x,y in((.128,.012),(.138,-.028))]
        both=0
        for z in(.075,-.075):m.tube([onA(s,.090,.050,z*.8),onA(s,.118,.008,z),onA(s,.120,-.064,z)],.0055,5,b,hang=H_SH_(s))
    both2(f);m.hide=hides(H_CH,[['arm',-9,.66]]);return m.finish()
def rust(h,h2=0x8a4a2a): A,B=srgb(h),srgb(h2);return lambda co,n,t:np.minimum(1,lerp(A,B,.75*sstep(.12,.42,noise(co,12)+.4*noise(co,37)))*lerp(.74,1.16,sstep(-.7,.9,n.y*.5+n.z*.35+n.x*.25)))
def a_cuirass_machine():
    m=Suit('a_cuirass_machine',neck=1);p=rust(0x6e7a80);e=met(0xc08a3e);dk=tone(0x3a3030);H_(m,*CH_FULL);RR=lambda y:.205+.012*gau(y,.93,.10);D=lambda y:(lambda t:max(.016,RR(y)*(1-.12*abs(math.cos(t)))-Rt(t,y)))
    trunk(m,[(y,D(y)) for y in(1.075,1.03,.975,.92,.865,.815,.785)],p,n=28,angle=24);yoke(m,1.075,D(1.075),p,neck=.104,ny=1.140);gorget(m,p,e,y1=1.195)
    for y in(1.050,.930,.805):trunk(m,[(y+.013,lambda t:D(y)(t)-.002),(y+.012,lambda t:D(y)(t)+.007),(y-.012,lambda t:D(y)(t)+.007),(y-.013,lambda t:D(y)(t)-.002)],e,n=28,angle=24);[stud(m,onT(TAU*(k+.5)/16,y,D(y)(TAU*(k+.5)/16)+.006)@RX(pi/2),.0062,zone=None,paint=p,seg=6) for k in range(16)]
    M=onT(0,.990,D(.99)(0)+.004)@RX(pi/2);m.lathe([(.052,-.004),(.054,.008),(.046,.014),(.038,.012),(.036,.004)],18,e,M=M,angle=30);m.lathe([(.037,.004),(.030,.009),(0,.011)],16,lambda co,n,t:lerp(srgb(0xff7a28),srgb(0xffd878),sstep(.96,1.02,co.y+.2*noise(co,30)*.1)),M=M,ao=0);[m.tube([M@V3(x,.013,-.034),M@V3(x,.013,.034)],.0036,5,dk) for x in(-.016,0,.016)];[stud(m,M@TR(.046*math.cos(a),.013,.046*math.sin(a)),.0045,zone=None,paint=p,seg=6) for a in[TAU*k/8 for k in range(8)]]
    M=onT(.62,.868,D(.868)(.62)+.004)@RX(pi/2);m.lathe([(.026,-.004),(.027,.008),(.021,.010)],14,e,M=M,angle=30);m.lathe([(.021,.008),(0,.009)],14,hexc(0xf4ecd8),M=M,ao=0);m.tube([M@V3(0,.011,.002),M@V3(.012,.011,-.012)],.0022,4,hexc(0xb82a1e),ao=0)
    for q in(1,-1):          # two stacks up the back, feeding over the shoulders
        t=pi-q*.42;P=[T_(t,.80,.052),T_(t,.90,.060),T_(t,1.02,.064)];P+=[P[-1]+V3(0,.10,-.006),P[-1]+V3(0,.20,-.012)];m.tube(P,.021,9,p,angle=40);m.lathe([(.021,0),(.028,.004),(.029,.020),(.022,.022),(.017,.010)],10,e,M=Matrix.Translation(P[-1]),angle=30,hang=h_trunk);bandsy=0
        m.tube(spline([T_(pi-q*.75,.98,.040),T_(pi-q*1.0,1.05,.070),V3(q*.150,1.17,-.050),V3(q*.140,1.165,.040),T_(q*.60,1.06,.050),T_(q*.45,1.00,.034)],4),.0105,7,met(0xb06a3a),angle=50)
    arming(m,0x3a3030);beltT(m,.792,.046,.050,dk);buckle(m,0,.792,.052,.024,e);skirt(m,[(.775,.180),(.66,.206),(.55,.226),(.548,.216)],tone(0x4a3a32),n=28,wav=.03);[panel(m,c-.34,c+.34,.765,.585,.196,.232,p,e,n=4,rows=3,t=.008) for c in(0,1.05,-1.05,2.1,-2.1,pi)]
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.010)]+[(.06+.11*i,.018 if i%2 else .006) for i in range(9)]+[(1.0,.006)],dk,n=12,angle=30);M=dome(m,s,.118,.088,p,e,y=.010,out=.012,ed=.0085);[stud(m,M@TR(.112*math.sin(a),.022,.112*math.cos(a))@RY(a)@RX(pi/2),.0066,zone=None,paint=e,seg=6,hang=H_SH_(s)) for a in[TAU*k/10 for k in range(10)]];m.lathe([(.020,.080),(.022,.094),(.012,.100),(0,.101)],8,e,M=M,hang=H_SH_(s));hoopL(m,'fore'+s,.0,.012,.0085,e,n=12)
    both2(f);return m.finish()
def a_cuirass_dead():
    m=Suit('a_cuirass_dead',neck=1);p=met(0x3e4450,.66,1.30,.04);e=met(0x8a94a0);bn=met(0xd8d2be,.70,1.1);gl=hexc(0x8ff0dc);cl=cloth(0x4a4460,.7,1.15);D=base(m,p,ridge=.010,d=.022,dk=0x2c2834);yoke(m,1.075,D(1.075),p,neck=.098,ny=1.138);gorget(m,p,e,y1=1.215,flare=.030)
    for k,y in enumerate((1.020,.978,.936,.896,.858)):
        for c in(0,pi):
            for q in(1,-1):tubeT(m,lambda u:T_(c+q*lerp(.07,1.30-.06*k,u),y-.030*u*u+.012*math.sin(pi*u),D(y)(0)+.004-.004*u),9,lambda u:.0085*(1-.55*u),bn if c==0 else e)
    tubeT(m,lambda u:T_(0,lerp(1.045,.835,u),D(.95)(0)+.005),6,.0095,bn);skull(m,onT(0,1.012,.046),.036,0xdcd6c2,0x8ff0dc);tubeT(m,lambda u:T_(pi,lerp(1.05,.82,u),.030),6,.010,e)
    beltT(m,.792,.044,.036,tone(0x2a2430));skull(m,onT(0,.792,.048),.022,0xb0b8c0,0x201c28);skirt(m,[(.776,.180),(.66,.206),(.56,.228),(.46,.246)],cl,n=30,wav=.06,fold=9);[panel(m,c-.27,c+.27,.52,.30,.236,.262,cl,None,n=4,rows=3,t=.004,rag=.10,seed=i,hang=h_skirt(cl=.6,leg=.6)) for i,c in enumerate((.35,-.35,1.05,-1.05,1.75,-1.75,2.45,-2.45,pi))]
    for q in(1,-1):panel(m,q*.70-.36,q*.70+.36,.765,.575,.196,.236,p,e,n=4,rows=3,t=.008,tip=.045)
    def f(s,g):
        limb(m,'arm'+s,[(-.05,.008),(.5,.008),(1.02,.008)],tone(0x2c2834),n=12);pauldron(m,s,((.030,-.020,.112,.132),(-.014,-.066,.124,.136)),p,e);M=dome(m,s,.120,.088,p,e,y=.014,out=.010)
        for a,h in((0,.115),(.85,.085),(-.85,.085)):spike(m,M@TR(.040+0*g,.060,.062*math.sin(a))@RX(a*.9)@RZ(-g*.35) if g>0 else M@TR(-.040,.060,.062*math.sin(a))@RX(a*.9)@RZ(-g*.35),.021,h,e,hang=H_SH_(s))
        [tubeT(m,lambda u:onA(s,.128*math.cos(lerp(-.9,.9,u))+.004,y,.128*math.sin(lerp(-.9,.9,u))),8,.0040,gl,hang=H_SH_(s),ao=0) for y in(-.021,)]
    both2(f);return m.finish()
