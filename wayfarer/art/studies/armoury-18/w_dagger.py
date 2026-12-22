from w_sword import *
def dh(m,gr,mt,pm='octa',ps=.92,y1=.066,r=.0155,gemc=None,y0=-.044): hilt(m,gr,mt,y0=y0,y1=y1,r=r,turns=6,pm=pm,ps=ps,gemc=gemc)
def w_dagger_rusty():
    m=Model('w_dagger_rusty');P=[(.0265,.095),(.0265,.18),(.018,.195),(.026,.212),(.0255,.30),(.012,.345),(.004,.338),(-.010,.372),(-.0235,.335),(-.0255,.24),(-.0265,.095)]
    edged(m,P,.0075,.007,lambda co,n,t:lerp(srgb(0x8a7a6c),srgb(0x9c4f22),sstep(-.1,.3,noise(co,34))),lambda co,n,t:srgb(0xa89a8e) if noise(co,40)<.1 else srgb(0xa86030))
    slab(m,[(-.052,.080),(-.044,.094),(0,.098),(.030,.096),(.034,.080),(.028,.074),(-.046,.070)],-.010,.010,lambda co,n,t:lerp(srgb(0x6a5040),srgb(0x9c4f22),sstep(-.2,.3,noise(co,50))),bevel=.0025)
    wrap(m,-.042,.066,.0155,8,0xb09a78,.0042);pole(m,-.060,.076,.0148,0x4a3626,0x6a5038);ribbon(m,[(-.014,-.040,.008),(-.026,-.062,.010),(-.018,-.090,.010)],.007,0xb09a78);return m.finish(reach=.025)
def w_dagger_steel():          # a rondel: two discs and a needle
    m=Model('w_dagger_steel');bl(m,.092,.500,W(.0190,.0125,.8,1.4),T(.0100,.0068,.8),0xdfe8f0,full=None,edge=.40)
    for y,r in((.082,.040),(-.056,.036)):m.lathe([(0,y-.008),(r*.8,y-.008),(r,y-.003),(r,y+.003),(r*.8,y+.008),(0,y+.008)],16,met(0xa8b4be),angle=30);m.lathe([(r*.82,y+.0078),(r*.76,y+.011),(r*.45,y+.012),(r*.42,y+.0085)],16,met(0x2f62b0),angle=30)
    grip(m,-.044,.070,.0155,7,paint=srgb(0x274a86));m.lathe([(.012,-.062),(.014,-.068),(.008,-.080),(0,-.083)],10,met(0xb9c4ce),angle=40);return m.finish(reach=.025)
def w_dagger_silver():
    m=Model('w_dagger_silver');bl(m,.098,.470,lambda u:(.0165+.0090*math.sin(math.pi*min(1,u*1.18)))*(1 if u<.72 else (1-((u-.72)/.28)**1.5))+.0002,T(.0076,.0050,.8),0xf4f7fb,full=(.62,.54))
    edged(m,symm(crv([(0,.070),(.028,.072),(.048,.094),(.046,.122),(.034,.100),(.014,.094),(0,.096)],4)),.0085,.004,met(0xe2e8f0),met(0xffffff));both(lambda M,s:gem(m,M@Fz(.083,.0085),.0090,0x3f62b8,0xcfe2ff));dh(m,0xe8e6ee,0xd8dee8,'cres',.95);return m.finish(reach=.025)
def w_dagger_bark():
    m=Model('w_dagger_bark');A,B=srgb(0x5a3820),srgb(0xc89858)          # one great thorn
    m.loft([[V3(-.006*math.sin(u*2)+.030*u*u+r*math.cos(a)*(1+.08*math.cos(3*a)),lerp(.080,.470,u),r*.72*math.sin(a)) for a in[TAU*j/9 for j in range(9)]] for u,r in((0,.026),(.08,.029),(.2,.026),(.45,.0195),(.7,.0125),(.88,.0062),(1,.0004))],lambda co,n,t:lerp(A,B,sstep(.09,.45,co.y))*(1+.10*math.sin(t*2.1+co.y*30)),angle=40)
    for s in(1,-1):leaf(m,TR(0,.078,0)@RZ(-s*1.25),.066,.017,0x3a7f3c,0x8fd060,t=.004);leaf(m,TR(0,.078,s*.010)@RX(s*1.1)@RZ(.2),.044,.014,0x3a7f3c,0x8fd060,t=.003)
    wrap(m,-.044,.064,.0152,7,0x5f9a48,.0034);pole(m,-.052,.076,.0150,0x5a3a20,0x8a6038);ball(m,.0205,grain(0x7a5230,0xb98a54,260),M=TR(0,-.068,0));return m.finish(reach=.025)
def w_dagger_kiln():
    m=Model('w_dagger_kiln');edged(m,symm([(0,.440),(.026,.355),(.037,.13),(.036,.095)]),.0100,.010,tone(0x4c4a5c,.1,.42,.85,1.2,.10),hexc(0xb8b4c4))
    both(lambda M,s:[(slab(m,poly(4,r+.006),.0085,.0118,met(0x35333f),M=M@TR(0,y,0),bevel=.0012),slab(m,poly(4,r),.0115,.0130,hexc(c),M=M@TR(0,y,0),bevel=0,ao=.1)) for y,r,c in((.165,.0130,0xffb040),(.235,.0105,0xff8a2a),(.295,.0080,0xff5a14))])
    slab(m,symm([(0,.104),(.044,.100),(.052,.084),(.044,.070),(0,.068)]),-.0140,.0140,met(0x5c5a6a),bevel=.0035);both(lambda M,s:[stud(m,M@Fz(.085,.014,x),.0055,zone=None,paint=hexc(0xff8a2a)) for x in(-.036,.036)]);dh(m,0x7a2f1c,0x5c5a6a,'octa',.9,y1=.064);return m.finish(reach=.025)
def w_dagger_lamp():
    m=Model('w_dagger_lamp');bl(m,.105,.480,W(.0235,.0195,.66,1.5),T(.0080,.0056,.78),0xf7e9c4,full=(.9,.8),fw=.30,edge_b=1.1)
    m.loft([[V3(x*q,y,z*q) for x,z in((.0052,0),(0,.0070),(-.0052,0),(0,-.0070))] for y,q in((.12,.6),(.15,1),(.32,.8),(.41,.1))],lambda co,n,t:lerp(srgb(0xffb52a),srgb(0xfff6b8),sstep(.40,.14,co.y)),angle=10,ao=0)
    edged(m,star(12,.048,.62),.0070,.0032,met(0xd9a441),hexc(0xffd878),M=TR(0,.088,0));both(lambda M,s:gem(m,M@Fz(.088,.0070),.0170,0xf09020,0xfff4b0,.45));dh(m,0xb8462a,0xd9a441,'ball',.9,y1=.052);return m.finish(reach=.025)
def w_dagger_isles():          # shark teeth set in driftwood
    m=Model('w_dagger_isles');P=crv([(.018,.075),(.021,.20),(.023,.33),(.018,.42),(.002,.455),(-.015,.42),(-.018,.30),(-.017,.18),(-.016,.075)],3);edged(m,P,.0100,.005,grain(0xa8906a,0xd8c49a,200),hexc(0x8a7450))
    for i in range(7):
        y=.125+.044*i;edged(m,[(.014,y-.018),(.030,y-.010),(.044-.002*(i%2),y+.010),(.026,y+.013),(.014,y+.018)],.0058,.0062,hexc(0xf4f2ea),hexc(0xffffff),angle=8);both(lambda M,s,y=y:m.tube([V3(s*.006,y-.008,.0104),V3(s*.018,y+.008,.0098)],.0018,4,hexc(0x3a6a7a),M=M,ao=.1))
    wrap(m,-.050,.070,.0150,9,0x3a8a96,.0042);pole(m,-.058,.084,.0145,0xa8906a,0xd8c49a);m.lathe([(.0165,-.058),(.022,-.066),(.018,-.080),(0,-.084)],9,tone(0xf0a890,nz=.1),angle=45)
    m.tube(spline([(0,-.080,.004),(.012,-.100,.010),(.006,-.118,.012)],4),.0018,4,hexc(0xe8dcb8));edged(m,[(-.006,-.118),(.016,-.118),(.006,-.146)],.0045,.004,hexc(0xf4f2ea),hexc(0xffffff),M=TR(.001,0,.012));return m.finish(reach=.025)
def w_dagger_sands():
    m=Model('w_dagger_sands');P=crv([(.026,.095),(.034,.17),(.058,.26),(.100,.345),(.148,.400)],5)+crv([(.108,.372),(.060,.330),(.014,.250),(-.014,.165),(-.024,.095)],5)[1:];n=len(P);edged(m,P,.0080,[.004]+[.010]*(n-2)+[.004],tone(0xd8dfe2,.1,.38,.84,1.08),hexc(0xffffff))
    both(lambda M,s:m.tube(spline([(s*x,y,.0080) for x,y in((.002,.10),(.010,.18),(.036,.265),(.084,.345))],4),lambda u:.0042*(1-.6*u),6,met(0xe0a838),M=M,angle=60,ao=.2))
    slab(m,symm(crv([(0,.106),(.024,.104),(.040,.090),(.034,.074),(.016,.068),(0,.068)],3)),-.0130,.0130,met(0xe0a838),bevel=.004);both(lambda M,s:gem(m,M@Fz(.087,.0125),.0100,0x12868e,0x80f0e0))
    m.loft([[V3(q.x*a,y,q.z*b) for q in ringpts(0,1,1,12,2.4)] for y,a,b in((-.088,.026,.0155),(-.080,.030,.0165),(-.066,.022,.0150),(-.040,.0145,.0130),(.010,.0140,.0128),(.050,.0165,.0140),(.070,.0205,.0150))],tone(0x7a3a24,-.09,.07,.9,1.15,.12),angle=60)
    bands(m,(-.050,.052),.0180,.008,met(0xe0a838));both(lambda M,s:(gem(m,M@Fz(-.078,.0150),.0090,0x12868e,0x80f0e0),[stud(m,M@Fz(y,.0128),.0038,zone=None,paint=met(0xe0a838)) for y in(-.028,-.008,.012,.032)]));return m.finish(reach=.025)
def w_dagger_canyon():
    m=Model('w_dagger_canyon');P=[(.030,.095),(.034,.20),(.036,.33),(.030,.40),(.012,.465)]+crv([(.012,.465),(-.002,.405),(-.020,.365),(-.021,.35)],3)[1:]+[(-.021,.20),(-.021,.095)];n=len(P);edged(m,P,.0085,[.006,.013,.014,.012,.006]+[.005]*(n-7)+[.002,.002],tone(0xc8d0d4,.1,.45,.86,1.08),hexc(0xffffff))
    slab(m,[(.050,.100),(.054,.084),(.046,.076),(-.040,.074),(-.046,.090),(-.036,.096)],-.0105,.0105,met(0xc08a3a),bevel=.003)
    H=[(-.092,.014,.010,-.004),(-.086,.024,.017,-.003),(-.070,.022,.0165,0),(-.040,.0165,.0145,.002),(0,.0165,.0145,.001),(.040,.0170,.0145,0),(.074,.0185,.0150,.001)]          # stag horn
    m.loft([[V3(a*math.cos(q)*(1+.10*math.cos(q*5+y*40))+c,y,b*math.sin(q)*(1+.10*math.cos(q*5+y*40))) for q in[TAU*j/12 for j in range(12)]] for y,a,b,c in H],lambda co,n,t:lerp(srgb(0xb89468),srgb(0xf2e4c4),sstep(-.3,.4,noise(co,34))),angle=55)
    band(m,.064,.0200,.010,zone=None,paint=met(0xc08a3a))
    for i in range(4):m.tube(spline([(.010-.004*i,-.080,.012),(.020-.006*i,-.104,.018),(.012-.009*i,-.142-.008*(i%2),.016)],3),.0020,4,hexc(0x9a5a30))
    ball(m,.0050,hexc(0x3ab8b0),M=TR(.012,-.112,.017),seg=7,rows=5);ball(m,.0050,hexc(0xd84a2a),M=TR(-.010,-.116,.017),seg=7,rows=5);return m.finish(reach=.025)
def w_dagger_jungle():
    m=Model('w_dagger_jungle');P=symm(crv([(0,.450),(.020,.38),(.032,.28),(.029,.18),(.019,.098)],4));edged(m,P,.0100,.010,two(0x1f7a58,0x5fd0a0,.1,.42,nz=.12),hexc(0xb8f8d8),mid=(.4,.75))
    both(lambda M,s:(m.tube([V3(.009*math.sin(u*TAU*1.6),lerp(.12,.36,u),.0104) for u in[i/24 for i in range(25)]],lambda u:.0030*(1-.5*u),5,met(0xe8b040),M=M,ao=.1),stud(m,M@Fz(.366,.0095),.0048,zone=None,paint=met(0xe8b040))))
    # a gold jaguar face for a guard
    slab(m,symm([(.0,.108),(.018,.112),(.030,.122),(.036,.106),(.030,.082),(.016,.068),(0,.066)]),-.0145,.0145,met(0xe8b040),bevel=.004)
    both(lambda M,s:([gem(m,M@Fz(.097,.0140,x),.0062,0x1f8a5c,0x9af0b8,.6) for x in(-.013,.013)],slab(m,[(-.007,.088),(.007,.088),(0,.079)],.014,.0185,hexc(0x4a2a1a),M=M,bevel=.0008),[slab(m,[(x-.003,.078),(x+.003,.078),(x,.068)],.0135,.0170,hexc(0xfff4dc),M=M,bevel=0) for x in(-.009,.009)]))
    wrap(m,-.046,.060,.0155,8,0xc8402c,.0040);pole(m,-.056,.074,.0148,0x6a3f22);bands(m,(.062,-.050),.0195,.009,met(0xe8b040));ball(m,.0185,two(0x1f7a58,0x5fd0a0,-.085,-.055),M=TR(0,-.068,0));feather(m,TR(.010,-.070,.012)@RZ(math.pi-.3)@RX(-.2),.075,.0100,(0xf0c040,0x20a070,0x1a7a90));return m.finish(reach=.025)
def w_dagger_peaks():
    m=Model('w_dagger_peaks');P=crv([(.018,.092),(.012,.16),(.014,.22),(.046,.29),(.078,.37),(.088,.430)],4)+crv([(.088,.430),(.046,.418),(-.002,.350),(-.026,.255),(-.022,.18),(-.016,.092)],4)[1:];n=len(P);k=20;edged(m,P,.0085,[.002]+[.013]*(k-1)+[.010]+[.004]*(n-k-1),tone(0xd4dce0,.1,.40,.85,1.1),lambda co,nn,t:srgb(0xffffff) if t%n<=k else srgb(0xa8b2b8))
    both(lambda M,s:m.tube(spline([(s*x,y,.0086) for x,y in((-.008,.12),(-.012,.20),(-.004,.27),(.022,.34))],4),.0022,4,hexc(0x8a96a0),M=M,ao=.1))
    m.lathe([(.017,.070),(.024,.074),(.024,.086),(.017,.092)],12,met(0xc88a38),M=Matrix.Diagonal((1.1,1,.8,1)),angle=30);cx=lambda y:V3(.006*math.sin((.07-y)*20),0,0)
    m.loft([[V3(q.x*a+cx(y).x,y,q.z*a*.86) for q in ringpts(0,1,1,12,2.4)] for y,a in((-.082,.020),(-.076,.026),(-.062,.0235),(-.030,.0165),(.004,.0185),(.008,.0200),(.012,.0185),(.045,.0165),(.074,.0170))],grain(0x4a2818,0x7a4a2c),angle=50);band(m,-.074,.0255,.008,zone=None,paint=met(0xc88a38))
    m.tube(spline([(.006,-.080,0),(.014,-.096,.006),(.030,-.104,.010),(.052,-.100,.012),(.072,-.108,.012)],4),.0016,4,hexc(0xe8dcb8))          # a string of little flags
    for i,c in enumerate((0x3f7be0,0xf4f0e4,0xd83a2a,0x3f9a4a,0xf0c040)):x=.018+.0115*i;slab(m,[(x,-.102),(x+.0095,-.102),(x+.0105,-.122),(x+.001,-.121)],.0105,.0118,hexc(c),bevel=0)
    return m.finish(reach=.025)
def w_dagger_machine():
    m=Model('w_dagger_machine');bl(m,.165,.480,W(.0215,.0165,.7,1.5),T(.0080,.0056,.78),0xc8d4d8,full=(.7,.6));slab(m,[(-.024,.150),(.024,.150),(.024,.176),(0,.190),(-.024,.176)],-.0115,.0115,met(0xb87a30),bevel=.002)
    m.tube([V3(.0155*math.cos(u*TAU*5),lerp(.095,.152,u),.0155*math.sin(u*TAU*5)) for u in[i/60 for i in range(61)]],.0036,6,met(0x9aa4a8),angle=70);pole(m,.085,.155,.0090,0x5a5f66,0x8a9096,wob=0)
    both(lambda M,s:gear(m,M@TR(0,.086,.012),.034,9,.0045,met(0xc88a38)));slab(m,poly(6,.028),-.010,.010,met(0x5a5f66),M=TR(0,.086,0),bevel=.002)
    m.tube([V3(0,y,0) for y in[lerp(-.044,.066,i/18) for i in range(19)]],lambda u:.0158+.0020*math.cos(u*TAU*9),12,tone(0x7a3a2a,nz=.1),angle=40);bands(m,(-.048,),.0200,.012,met(0xb87a30));rod(m,(0,-.050,0),(0,-.072,0),.0060,met(0x8a9096))
    for s in(1,-1):torus(m,.0125,.0050,met(0xc88a38),M=TR(s*.0145,-.084,0)@RX(math.pi/2),seg=14)          # wind it up here
    return m.finish(reach=.025)
def w_dagger_market():          # a punch-dagger: the hand goes across
    m=Model('w_dagger_market');edged(m,symm([(0,.440),(.016,.340),(.044,.120),(.046,.100)]),.0098,.012,tone(0xd8dfe2,.1,.42,.84,1.1),hexc(0xffffff),mid=(.35,.8))
    both(lambda M,s:slab(m,symm([(0,.33),(.0085,.19),(.0125,.125),(0,.118)]),.0085,.0118,met(0xe0a838),M=M,bevel=.0015));slab(m,symm([(0,.116),(.052,.112),(.056,.096),(.050,.084),(0,.080)]),-.0125,.0125,met(0xe0a838),bevel=.003)
    for s in(1,-1):m.tube(spline([(s*.044,.090,0),(s*.047,.040,0),(s*.046,-.020,0),(s*.040,-.085,0)],4),lambda u:.0078-.0022*u,8,met(0xe0a838),squash=.8,angle=60);ball(m,.0072,met(0xe0a838),M=TR(s*.040,-.088,0),seg=9,rows=6)
    for y in(.018,-.024):m.lathe([(.0095,-.044),(.0125,-.030),(.0140,0),(.0125,.030),(.0095,.044)],10,tone(0x7a2a5a,nz=.12),M=TR(0,y,0)@RZ(math.pi/2),angle=50)
    both(lambda M,s:[gem(m,M@Fz(.098,.0125,x),.0072,*c) for x,c in((-.032,(0x1f8a5c,0x9af0b8)),(0,(0xa8231c,0xff8a70)),(.032,(0x2a5cc0,0x9ccaff)))]);return m.finish(reach=.025)
def w_dagger_godbones():
    m=Model('w_dagger_godbones');r=random.Random(9);P=[]
    for i in range(9):u=i/8;P.append((.030*(1-u**2.2)*(.9+.2*(i%2))+.0005,lerp(.098,.440,u)))
    Q=[(-.028*(1-u**2.2)*(.9+.2*((i+1)%2))-.0005,lerp(.098,.440,u)) for i,u in enumerate([k/8 for k in range(8)])];edged(m,P+Q[::-1],.0105,.012,lambda co,n,t:srgb(0x4a5058)*(1+.5*noise(co,60)),lambda co,n,t:srgb(0x8a949e)*(1.15 if t%2 else .75),angle=5,mid=(.45,.7))
    ring=[]          # an ammonite, coiled, for a guard
    for i in range(46):u=i/45;a=u*TAU*2.3;q=.0075+.026*u**1.2;ring.append(V3(q*math.sin(a),.082+q*math.cos(a),0))
    m.tube(ring,lambda u:.0035+.0085*u,9,lambda co,n,t:lerp(srgb(0xb8844a),srgb(0xf4dcaa),.5+.5*math.sin(math.atan2(co.x,co.y-.082)*16)),squash=1.25,angle=60)
    m.loft([[V3(a*math.cos(q)*(1+(.14*math.cos(3*q))),y,a*.9*math.sin(q)) for q in[TAU*j/12 for j in range(12)]] for y,a in((-.100,.006),(-.094,.020),(-.080,.0225),(-.064,.0150),(-.02,.0130),(.03,.0135),(.056,.0170))],tone(0xe8d8b0,-.1,.06,.85,1.05,.10),angle=55);wrap(m,-.040,.034,.0150,7,0x8a4a34,.0036);return m.finish(reach=.025)
def w_dagger_hive():
    m=Model('w_dagger_hive');m.loft([[V3(x+a*math.cos(q),y,b*math.sin(q)) for q in[TAU*j/10 for j in range(10)]] for y,a,b in((.095,.020,.013),(.12,.0235,.0145),(.18,.0205,.0125),(.27,.0145,.0088),(.36,.0082,.0050),(.45,.0030,.0020),(.490,.0002,.0002)) for x in[.024*((y-.095)/.395)**2]],lambda co,n,t:lerp(srgb(0x3a2416),srgb(0xffb52a),sstep(.12,.42,co.y))*(1.12 if n.z>.3 else .92),angle=60)
    for s in(1,-1):          # two barbs
        for y in(.30,.36):edged(m,[(s*.004+.010,y),(s*.026+.012,y-.026),(s*.007+.010,y+.022)],.0030,.003,hexc(0xffc850),hexc(0xffe08a),M=TR(0,0,0))
    slab(m,poly(6,.038),-.0095,.0095,met(0xe8a020),M=TR(0,.082,0),bevel=.003);both(lambda M,s:[slab(m,poly(6,.0108),.0088,.0118,hexc(c),M=M@TR(x,.082+y,0),bevel=.0015,ao=.3) for x,y,c in((0,0,0xffd860),(.0195,.0113,0x7a4a14),(-.0195,.0113,0xffd860),(.0195,-.0113,0xffd860),(-.0195,-.0113,0x7a4a14),(0,.0225,0x7a4a14),(0,-.0225,0xffd860))])
    m.tube([V3(0,y,0) for y in[lerp(-.086,.056,i/28) for i in range(29)]],lambda u:.0150+.006*math.sin(math.pi*(1-u)**1.6)*(1 if u>.02 else .4),12,lambda co,n,t:srgb(0x2a1c14) if math.sin(co.y*210)>0 else srgb(0xf0b030),angle=60);fur(m,.062,.014,.020,(0xfff0c0,0xf0c860),10,2,out=.5);return m.finish(reach=.025)
def w_dagger_dream():
    m=Model('w_dagger_dream');P=[(.026,.100),(.034,.21),(.022,.262),(.030,.330),(.006,.460),(-.012,.36),(-.028,.310),(-.024,.19),(-.032,.150),(-.026,.100)]          # a piece of somebody's mirror
    edged(m,P,.0060,.0035,lambda co,n,t:lerp(lerp(srgb(0x6a7ad8),srgb(0xd8b0f0),sstep(.1,.28,co.y+.5*co.x)),srgb(0xfff0f8),sstep(.24,.44,co.y-.8*co.x)),hexc(0xffffff),angle=6)
    both(lambda M,s:[m.tube([V3(s*a[0],a[1],.0062),V3(s*b[0],b[1],.0062)],.0011,3,hexc(0xffffff),M=M,ao=0) for a,b in(((.004,.16),(.022,.262)),((.004,.16),(-.024,.19)),((.004,.16),(-.004,.36)))])
    edged(m,symm(crv([(0,.124),(.020,.116),(.034,.126),(.046,.108),(.036,.092),(.042,.072),(.018,.076),(0,.064)],3)),.0105,.004,met(0xb8a0d8),met(0xf0e0ff));both(lambda M,s:edged(m,star(5,.014,.45),.0045,.003,hexc(0xffe88a),hexc(0xfffbe0),M=M@TR(0,.096,.0105)))
    wrap(m,-.046,.062,.0148,6,0xf0a8c8,.0062);pole(m,-.056,.072,.0140,0x4a3a88,0x6a58a8);ribbon(m,[(.012,-.044,.006),(.030,-.070,.012),(.020,-.104,.008),(.036,-.140,.012)],lambda u:.0085*(1-.3*u),0xf0a8c8);ribbon(m,[(-.012,-.044,.006),(-.026,-.064,.012),(-.022,-.096,.010),(-.034,-.118,.008)],lambda u:.0085*(1-.3*u),0xf0a8c8);edged(m,star(4,.022,.5),.0075,.004,hexc(0xffe88a),hexc(0xfffbe0),M=TR(0,-.066,0));return m.finish(reach=.025)
def w_dagger_fen():          # a reed-cutter's hook
    m=Model('w_dagger_fen');P=crv([(.014,.088),(.018,.15),(.012,.22),(.030,.300),(.078,.340),(.128,.318)],5)+crv([(.150,.300),(.136,.362),(.076,.396),(.008,.360),(-.026,.270),(-.022,.17),(-.014,.088)],5);n=len(P);edged(m,P,.0070,[.002]+[.011]*25+[.004]*(n-26),tone(0x8a9a94,.1,.38,.85,1.1,.10),lambda co,nn,t:srgb(0xeef6f0) if t%n<26 else srgb(0x6a7a74))
    m.lathe([(.0165,.066),(.021,.070),(.021,.086),(.0165,.092)],10,met(0x6a7a5a),angle=30);m.loft([[V3(q.x*a+c,y,q.z*a*.9) for q in ringpts(0,1,1,12,2.4)] for y,a,c in((-.100,.012,-.010),(-.092,.020,-.009),(-.070,.0190,-.004),(-.030,.0165,.002),(.020,.0175,.001),(.074,.0160,0))],grain(0x3a3a2c,0x6a6a4a),angle=55)
    wrap(m,-.010,.030,.0182,4,0xb8b06a,.0040)
    for i,(a,L) in enumerate(((.25,.075),(-.1,.090),(-.45,.066))):leaf(m,TR(-.004,-.012,.016)@RZ(math.pi+a)@RX(-.15),L,.0050,0x5a7a3a,0xa8b860,curl=.05)
    return m.finish(reach=.025)
def w_dagger_fire():
    m=Model('w_dagger_fire');c=lambda u:.011*math.sin(u*math.pi*3.4)*(1-.3*u);blade(m,.096,.475,lambda u:.0245*(1-.35*u) if u<.8 else .0176*(1-((u-.8)/.2)**1.5)+.0002,T(.0090,.0060,.84),zone=None,st=[i/26 for i in range(27)],cx=c,full=None,edge=.55,angle=12,paint=lambda co,n,k:lerp(lerp(srgb(0xffd860),srgb(0xff7a1e),sstep(.09,.25,co.y)),srgb(0xc02a14),sstep(.24,.47,co.y))*(1.25 if k in(0,6,7,14) else .98))
    ho=lambda co,n,t:srgb(0x4a4450)*(.8+.55*sstep(-.3,.9,n.y))
    for s in(1,-1):m.loft([[V3(s*x,y+v.x*q,v.z*q) for v in ringpts(0,1,1,6,2)] for x,y,q in((.0,.082,.018),(.018,.084,.017),(.034,.080,.013),(.048,.090,.010),(.056,.110,.005),(.054,.124,.0005))],ho,angle=10)
    both(lambda M,s:gem(m,M@Fz(.084,.0170),.0105,0xe0480e,0xffe08a,.8));dh(m,0x5a2a20,0x5a5260,None,y1=.058);m.lathe([(.013,-.054),(.024,-.066),(.026,-.076),(.014,-.092),(0,-.098)],6,ho,angle=10);return m.finish(reach=.025)
def w_dagger_frost():
    m=Model('w_dagger_frost')
    for (x,z,a,r,h) in((0,0,.0,.0225,.385),(.016,.004,-.14,.0115,.20),(-.015,-.003,.13,.0130,.235),(.004,.012,-.05,.0090,.13)):crystal(m,TR(x,.088,z)@RZ(a),r,h,0x5ab0e0,0xeafaff,6,.9)
    m.loft([[V3(x,.080+q.x*h,q.z*h) for q in ringpts(0,1,1,9,2.2)] for x,h in((-.050,.002),(-.044,.012),(-.022,.013),(0,.019),(.022,.013),(.044,.012),(.050,.002))],tone(0xe8dcc0,.06,.1,.85,1.05),angle=50);fur(m,.068,.015,.030,(0xe8eef2,0xb8c4cc),11,2);wrap(m,-.046,.050,.0152,8,0x5a7a9a,.0040);pole(m,-.056,.064,.0146,0x8a6a4a);ball(m,.0190,tone(0xe8dcc0,-.09,-.05,.85,1.05),M=TR(0,-.070,0));return m.finish(reach=.025)
def w_dagger_shire():          # an orchard knife
    m=Model('w_dagger_shire');P=crv([(.018,.092),(.024,.16),(.022,.24),(.030,.32),(.056,.385)],5)+crv([(.066,.420),(.020,.410),(-.014,.350),(-.024,.25),(-.020,.16),(-.016,.092)],5);n=len(P);edged(m,P,.0072,[.002]+[.011]*21+[.004]*(n-22),tone(0xd0d8dc,.1,.40,.86,1.1),lambda co,nn,t:srgb(0xffffff) if t%n<22 else srgb(0x9aa6ac))
    both(lambda M,s:[leaf(m,M@TR(s*(-.004),.150+.030*i,.0070)@RZ(q*.7),.026,.0052,0x7a8a90,0xaab8be,curl=0,t=.0012) for i in range(5) for q in(1,-1)])
    m.lathe([(.015,.064),(.0205,.068),(.0205,.082),(.0165,.092)],12,met(0xb8863a),angle=30);m.loft([[V3(q.x*a+c,y,q.z*b) for q in ringpts(0,1,1,12,2.5)] for y,a,b,c in((-.092,.010,.009,-.006),(-.084,.021,.016,-.005),(-.062,.0215,.0160,-.002),(-.02,.0160,.0138,.001),(.03,.0170,.0140,0),(.066,.0150,.0130,0))],grain(0x9a5a2c,0xd09050),angle=55)
    both(lambda M,s:[stud(m,M@Fz(y,.0136),.0046,zone=None,paint=met(0xb8863a)) for y in(-.050,-.010,.030)]);torus(m,.0085,.0024,met(0xb8863a),M=TR(-.006,-.098,0)@RX(math.pi/2),seg=12);return m.finish(reach=.025)
