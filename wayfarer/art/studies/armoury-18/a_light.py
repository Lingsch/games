from a_medium import *
def rolled(m,sh,d=.012,v=.10):          # shirt sleeves rolled above the elbow... to just below it
    both2(lambda s,g:(sleeve(m,s,[(0,d+.002),(.35,d+.006),(.75,d+.006),(1.0,d+.004)],sh),limb(m,'fore'+s,[(-.06,d+.006),(v,d+.004),(v+.02,d+.012),(v+.16,d+.014),(v+.18,d+.002)],sh,n=12)));m.hide=hides(H_CH,H_AR,[['fore',-9,v+.10]])
def vest(m,p,edge=None,a=.10,d=.022,y1=1.075,y0=.66,arm=.62,n=26,r1=.212,back=True,hem=None):
    """a sleeveless body, open down the front by `a`, cut away round the arms"""
    trunk(m,[(lerp(y1,.79,i/7),d) for i in range(8)],p,n=n,a0=a,a1=TAU-a);A=[a+(TAU-2*a)*j/n for j in range(n+1)]
    m.loft([[T_(t,y1,d) for t in A],[T_(t,y1,d).lerp(V3(math.sin(t)*.112,1.138,math.cos(t)*.106),.5)+V3(0,.008,0) for t in A],[V3(math.sin(t)*.112,1.134,math.cos(t)*.106) for t in A]],p,caps=False,closed=False,hang=lambda co:h_neck(co) if math.hypot(co.x,co.z)<.14 else (0,'spine','spine',0,0),angle=50,orient='T')
    H=h_skirt(cl=.1,leg=.5);skirt(m,[(.80,.180),(.72,.194),(y0,r1),(y0+.002,r1-.010)],p,n=n,a0=a,a1=TAU-a,hang=H)
    if edge:
        for q in(1,-1):m.tube([V3(math.sin(q*a)*.112,1.134,math.cos(a)*.106)]+[T_(q*a,y,d+.001) for y in(1.075,1.0,.92,.85,.80)]+[Sx(q*a,y,r) for y,r in((.72,.196),(y0,r1+.002))],.0060,5,edge,squash=.7,hang=lambda co:h_trunk(co) if co.y>.79 else H(co))
        m.tube([Sx(t,y0+.002,r1) for t in A],.0060,5,edge,squash=.7,hang=H)
def laces(m,ys,a,d,p,r=.0036): [m.tube([T_(-q*a,y,d),T_(q*a,y-.022,d+.003)],r,4,p) for y in ys for q in(1,-1)]
def pouch(m,t,p,y=.765,s=1,b=True): M=onT(t,y,.048);m.box((.050*s,.052*s,.030*s),p,bevel=.008*s,segs=1,M=M);m.box((.054*s,.022*s,.034*s),p,bevel=.006*s,segs=1,M=M@TR(0,.018*s,.001));b and stud(m,M@TR(0,.008*s,.019*s)@RX(pi/2),.0055*s,zone=None,paint=BR(),seg=6)
def a_jerkin():
    m=Suit('a_jerkin',neck=1);sh=cloth(0xe8dcc0,.80,1.08);lt=tone(0x8a5a34,nz=.07);dk=tone(0x5a3822);under(m,sh,.012);yoke(m,1.075,.012,sh,neck=.098,ny=1.135);collar(m,sh,r=.092,y0=1.10,y1=1.165,gap=.55,flare=.028);rolled(m,sh);skirt(m,[(.79,.172),(.66,.196),(.575,.208),(.573,.198)],sh,n=24,wav=.02)
    vest(m,lt,dk,a=.16);laces(m,(1.035,.99,.945,.90,.855),.17,.026,cloth(0xe8d8b0));both2(lambda s,g:[panel_arm(m,s,lt,dk)])
    for t in(.75,-.75,pi):seam(m,lambda y:T_(t,y,.0225),1.06,.80,7,.0036,dk,seg=5)
    beltT(m,.795,.040,.034,dk);buckle(m,0,.795,.036,.021,BR());pouch(m,1.0,tone(0x6e4628));pouch(m,-1.25,tone(0x6e4628),s=.85);return m.finish()
def panel_arm(m,s,p,e,k=1.0,n=9):          # a short flap over the point of the shoulder
    pauldron(m,s,((.070*k,.018,.056,.110),),p,e,a=(-1.5,1.5),n=n,ed=.0048);dome(m,s,.074,.040,p,None,y=.046,out=-.004,rows=3)
def a_padded():
    m=Suit('a_padded',neck=1);p=cloth(0xb8a888,.76,1.14);dk=cloth(0x8a7a5a);lt=tone(0x6a4628);coat(m,p,d=.026,sd=.018,sk=(.78,.52,.186,.236),wav=0,cuffv=.94);m.neck=1
    for q in(1,-1):
        for k in range(9):tubeT(m,lambda u:T_(TAU*k/9+q*u*1.15,lerp(1.06,.80,u),.0262),8,.0036,dk,seg=5);H=h_skirt(cl=.25,leg=.55);m.tube([Sx(TAU*k/9+q*u*.9,lerp(.76,.54,u),lerp(.191,.234,u**.9)) for u in[i/5 for i in range(6)]],.0036,5,dk,hang=H)
    seam(m,lambda y:T_(0,y,.0275),1.08,.80,7,.0050,lt,seg=5)
    for y in(1.04,.985,.93,.875):m.tube([T_(-.18,y,.030),T_(.05,y,.034)],.0050,5,lt);ball(m,.0105,lt,M=Matrix.Translation(T_(.08,y,.036))@Matrix.Diagonal((.7,1.3,.7,1)),seg=7,rows=5)
    m.loft([neckring(m,1.10,.122),neckring(m,1.13,.118),neckring(m,1.16,.120),neckring(m,1.195,.118),neckring(m,1.20,.108),neckring(m,1.15,.096)],p,caps=False,hang=h_neck,angle=50,orient='T');[m.tube(P+[P[0]],.0036,5,dk,caps=False,hang=h_neck) for P in(neckring(m,1.145,.1205),neckring(m,1.172,.1205))]
    beltT(m,.795,.040,.038,lt);buckle(m,0,.795,.040,.020,met(0xa8aeb4))
    both2(lambda s,g:([limb_ring(m,'arm'+s,v,.0215,.0036,dk) for v in(.08,.28,.48,.68,.88)],[limb_ring(m,'fore'+s,v,.0195,.0036,dk) for v in(.12,.34,.56,.78)]));return m.finish()
def limb_ring(m,b,v,d,r,p,n=12): hoopL(m,b,v,d,r,p,n=n,seg=5)
def pelt(m,rows,L,cols,d=.016,n=24,out=.30,seed=3,w=1.15,**k):
    for i,y in enumerate(rows):furT(m,y,d+.002*(i%2),L,cols,n=n,out=out,seed=seed+i,w=w,**k)
def a_redeyehide():
    m=Suit('a_redeyehide',neck=1);hd=tone(0x4a3428);F=(0x5a3a22,0x6e4a2c,0x4a2e1c,0x7a5636);lt=tone(0x3a2618);coat(m,hd,d=.014,sk=(.78,.50,.178,.238),wav=.02,cuffv=.94);m.neck=1
    pelt(m,(.83,.875,.92,.965,1.01),.080,F,d=.018,n=22,a0=.42,a1=TAU-.42)
    H=h_skirt(cl=.25,leg=.55);[furband(m,[(Sx(t,y,r),V3(math.sin(t),0,math.cos(t)),V3(0,-1,0)) for t in[lerp(.30,TAU-.30,i/24) for i in range(25)]],.085,F,.30,int(y*100),hang=H,w=1.15) for y,r in((.735,.194),(.68,.206),(.62,.218),(.56,.229))]
    HM=h_mantle;m.loft(mring(ks=(0,.25,.5,.8),reach=.280,y0=1.05,front=.125),hd,caps=False,hang=HM,angle=50,orient='T')
    for k,(q,L,n) in enumerate(((.78,.105,24),(.55,.095,22),(.32,.085,18),(.12,.070,14))):furband(m,[(p,V3(p.x,.02,p.z).normalized(),V3(p.x*1.2,-.75,p.z*1.2).normalized()) for p in mring(ks=(q,),reach=.280,y0=1.05,front=.125,n=n)[0]],L,F,.55,k*3+2,hang=HM,w=1.25)
    # the old bear's head on the left shoulder, one red eye open
    A=AT['armL'];M=Matrix.Translation(A+V3(.045,.055,.030))@RY(.55)@RX(.25);Hs=H_SH_('L');bp=lambda co,n,t:srgb(0x5a3a22)*lerp(.75,1.2,sstep(-.6,.9,n.y));ball(m,.082,bp,M=M@Matrix.Diagonal((1.0,.80,1.05,1)),seg=12,rows=8,hang=Hs)
    m.loft([[M@V3(q.x*a,q.y*b-.012,z) for q in ringpts(0,1,1,10,2.2)] for a,b,z in((.050,.040,.055),(.042,.033,.090),(.036,.028,.118),(.022,.018,.130))],lambda co,n,t:srgb(0x8a6240)*lerp(.8,1.15,sstep(-.5,.9,n.y)),hang=Hs,angle=50);ball(m,.0165,hexc(0x1c1418),M=M@TR(0,.004,.130)@Matrix.Diagonal((1.2,.8,.8,1)),seg=7,rows=5,hang=Hs)
    for q in(1,-1):ball(m,.026,bp,M=M@TR(q*.056,.056,-.010)@Matrix.Diagonal((1,1,.5,1)),seg=8,rows=5,hang=Hs);ball(m,.0125,hexc(0xe8281c) if q>0 else hexc(0x1c1418),M=M@TR(q*.038,.026,.066)@Matrix.Diagonal((1,.8,.6,1)),seg=7,rows=5,hang=Hs,ao=0);[spike(m,M@TR(q*.024,-.030,.100-.030*k)@RX(pi),.0052,.024,bone,seg=5,hang=Hs) for k in range(2)]
    beltT(m,.795,.046,.034,lt);buckle(m,0,.795,.036,.022,bone);[spike(m,onT(t,1.005-.030*math.cos(t*2.2),.050)@RZ(pi),.0085,.050,bone,seg=6) for t in(-.36,-.18,0,.18,.36)];m.tube([T_(t,1.045-.036*math.cos(t*2.0),.046) for t in[lerp(-.62,.62,i/12) for i in range(13)]],.0045,5,lt)
    both2(lambda s,g:furL(m,'fore'+s,.62,.014,.060,F,n=11));return m.finish()
def rosette(base,spot,mid,f=15): 
    B,S_,Mi=srgb(base),srgb(spot),srgb(mid)
    def fn(co,n,t): c=B;v=noise(co*1.0,f);c=S_ if .10<v<.26 else Mi if v>=.26 else B;return np.minimum(1,c*lerp(.78,1.12,sstep(-.6,.8,n.y*.4+n.z*.4+n.x*.2)))
    return fn
def spotsT(m,rows,n,d,ring,mid,seed=3,a0=0,a1=TAU,f=None,hang=None,rr=.017):          # rosettes: broken dark rings
    r=random.Random(seed);f=f or (lambda t,y:onT(t,y,d))
    for i,y in enumerate(rows):
        for k in range(n):
            t=a0+(a1-a0)*(k+.5*(i%2)+r.uniform(-.12,.12))/n;q=rr*r.uniform(.75,1.15);M=f(t,y+r.uniform(-.008,.008));a=r.uniform(0,TAU);slab(m,poly(6,q*.55,a,1,.85),-.001,.0012,mid,M=M,bevel=0,hang=hang)
            for j in range(3):b=a+TAU*j/3;slab(m,[(q*u*math.sin(c),q*u*.85*math.cos(c)) for u,c in((.62,b),(.62,b+.8),(.62,b+1.6),(1.05,b+1.5),(1.1,b+.8),(1.05,b+.1))],-.001,.0016,ring,M=M,bevel=0,hang=hang)
def jaguar(m,base,spot,mid,belly,claw,cord,bead=None,sk=(.78,.44,.178,.250)):
    b=cloth(base,.80,1.12);sp,mi=hexc(spot),hexc(mid);coat(m,b,d=.016,sk=sk,wav=.02,cuffv=.94);m.neck=1;spotsT(m,(1.02,.965,.91,.855),9,.0165,sp,mi);H=h_skirt(cl=.25,leg=.55)
    y1,y0,r0,r1=sk;spotsT(m,[lerp(.72,y0+.04,k/3) for k in range(4)],10,0,sp,mi,seed=8,f=lambda t,y:frame(Sx(t,y,lerp(r0,r1,((y1-y)/(y1-y0))**.9)+.001),V3(math.sin(t),.12,math.cos(t))),hang=H,rr=.019)
    both2(lambda s,g:[spotsT(m,(.18,.50,.82),5,0,sp,mi,seed=5+g,f=lambda t,v:onL('arm'+s,t,v,.0165),hang=h_limb('arm'+s),rr=.016),spotsT(m,(.25,.60),4,0,sp,mi,seed=9+g,f=lambda t,v:onL('fore'+s,t,v,.0150),hang=h_limb('fore'+s),rr=.015)])
    be=cloth(belly);trunk(m,[(lerp(1.075,.79,i/6),.0195) for i in range(7)],be,n=6,a0=-.20,a1=.20);seam(m,lambda y:T_(0,y,.0205),1.06,.80,6,.0040,tone(cord),seg=5);furT(m,1.070,.018,.046,(belly,base),n=26,out=.5);[furL(m,'fore'+s,.86,.012,.034,(belly,base),n=11,out=.5) for s in LR]
    P=[T_(t,1.045-.050*math.cos(t*2.0),.034) for t in[lerp(-.66,.66,i/14) for i in range(15)]];m.tube(P,.0045,5,tone(cord))
    for i,t in enumerate(lerp(-.54,.54,k/8) for k in range(9)):
        y=1.040-.050*math.cos(t*2.0)
        if i%2==0:spike(m,onT(t,y,.036)@RZ(pi)@RX(.15),.0095,.046,claw,seg=6)
        else:ball(m,.0085,bead or claw,M=Matrix.Translation(T_(t,y-.004,.038)),seg=7,rows=5)
def a_jaguarcoat():
    m=Suit('a_jaguarcoat',neck=1);jaguar(m,0xe0a040,0x2e1e1a,0xb0702a,0xf6e6c2,bone,0x4a2e1c,met(0x2f9a6a));beltT(m,.795,.048,.034,met(0x2f8a5a,.75,1.2));slab(m,poly(8,.026,pi/8),0,.008,met(0xf0b83a),M=onT(0,.795,.036),bevel=.002);[slab(m,poly(4,.013,0),0,.004,met(0xf0b83a),M=onT(t,.795,.034),bevel=.001) for t in(.45,-.45,.9,-.9,1.5,-1.5,2.2,-2.2,pi)];return m.finish()
def a_jaguarhide():
    m=Suit('a_jaguarhide',neck=1);jaguar(m,0xc8d0dc,0x4a5270,0x98a4bc,0xf6f8fc,met(0xe8eef8),0x3a4468,met(0x4a8ad8),sk=(.78,.34,.178,.262));si=met(0xdce6f2);beltT(m,.795,.044,.034,cloth(0x3a4a8a));slab(m,crescent(.030,.40),0,.008,si,M=onT(0,.798,.036),bevel=.0018)
    both2(lambda s,g:(slab(m,crescent(.062,.38),-.003,.004,si,M=Matrix.Translation(onA(s,.030,.090,0))@RZ(-g*.42)@RX(-pi/2)@RZ(g*pi/2),bevel=.0015,hang=H_SH_(s)),hoopL(m,'fore'+s,.62,.018,.0060,si,n=12)));bandS(m,.375,.260,.028,cloth(0x3a4a8a),wav=.02,fold=9,yr=(.78,.34),hang=h_skirt(cl=.25,leg=.55));starsS(m,[(t,.375,.266) for t in[TAU*k/12 for k in range(12)]],.011,si);return m.finish()
def a_bark_vest():
    m=Suit('a_bark_vest',neck=1);bk=bark(0x7a5634,0xb08a5c);vn=tone(0x4e6e2c);sh=cloth(0x6a7a48);under(m,sh,.010);yoke(m,1.075,.010,sh,neck=.098,ny=1.135);rolled(m,sh);skirt(m,[(.79,.172),(.66,.200),(.56,.216),(.558,.206)],sh,n=24,wav=.02);r=random.Random(5)
    for k in range(11):          # staves of bark, bound with living vine
        t=TAU*k/11;w=TAU/11*.44;y1=1.065-.02*(k%2);y0=.74+.02*((k*3)%4);m.loft([[T_(t+u*w,y,.018+.010*(1-u*u)) if y>.79 else Sx(t+u*w,y,.196+.010*(1-u*u)) for u in(-1,-.4,.4,1)]+[T_(t+u*w,y,.012) if y>.79 else Sx(t+u*w,y,.188) for u in(1,-1)] for y in(y1,1.0,.94,.88,.82,.765,y0-.0)],bk,angle=28)
    for y in(1.02,.915,.82):tubeT(m,lambda u:T_(u*TAU,y+.010*math.sin(u*TAU*4+y*30),.032),32,.0068,vn)
    [leaf(m,onT(t,y,.036,roll=q)@RX(-.35),.034,.012,0x3e6a28,0x8ab848) for t,y,q in((.3,1.03,1.0),(-.5,1.01,-1.2),(1.4,.92,1.1),(-1.1,.91,-.9),(.7,.83,.8),(-.2,.82,-1.0),(2.4,1.02,1),(3.4,.92,-1),(2.8,.82,1))]
    both2(lambda s,g:(pauldron(m,s,((.070,.016,.054,.110),(.030,-.022,.102,.122)),bk,None),[leaf(m,Matrix.Translation(onA(s,.060+.030*math.cos(a),.056,.060*math.sin(a)))@RY(g*(pi/2)-a*g)@RX(1.8),.060,.019,0x3e6a28,0x9ac850,hang=H_SH_(s)) for a in(-.8,0,.8)]));return m.finish()
def a_gilt():
    m=Suit('a_gilt',neck=1);lt=tone(0xb8902e,lo=.8,nz=.08);dk=tone(0x4a3018);go=met(0xf0c040);rd=cloth(0x8a2a24);coat(m,rd,d=.008,sk=(.78,.56,.172,.212),wav=.02,cuffv=.94);m.neck=1;vest(m,lt,dk,a=.12,d=.020,y0=.60,r1=.218)
    for y in(1.03,.98,.93,.88,.84):m.tube([T_(-.14,y,.026),T_(.14,y,.026)],.0060,5,dk,squash=.6);buckle(m,.10,y,.028,.011,go)
    studsT(m,[(t,y) for y in(1.04,.96,.88) for t in(.45,-.45,.85,-.85,1.5,-1.5,2.1,-2.1,2.7,-2.7)],.022,.0070,go);strapT(m,.95,-.85,None,d=.030,w=.017,h=0x4a3018,buck=go);beltT(m,.795,.046,.034,dk);slab(m,star(8,.030,.72),0,.008,go,M=onT(0,.795,.036),bevel=.002)
    for t in(.55,1.15,-.55,-1.15,2.0,-2.0,2.75,-2.75):panel(m,t-.24,t+.24,.77,.545+.02*(t%1),.200,.232,lt,dk,n=3,rows=3,t=.007,tip=.026,er=.0040)
    M=dome(m,'L',.122,.092,go,met(0x8a5a1a),y=.012,out=.010);[tubeT(m,lambda u:M@V3(.118*math.sin(lerp(.1,1.45,u))*math.cos(a),.092*math.cos(lerp(.1,1.45,u))+.002,.118*math.sin(lerp(.1,1.45,u))*math.sin(a)),6,.0050,met(0x8a5a1a),hang=H_SH_('L')) for a in(-.9,-.3,.3,.9)];panel_arm(m,'R',lt,dk)
    ribbon(m,[V3(math.sin(t)*.118,1.140-.020*max(0,math.cos(t)),math.cos(t)*.114+.004) for t in[TAU*i/16 for i in range(17)]],.026,0x8a2a24,hang=h_neck);both2(lambda s,g:(limb(m,'fore'+s,[(.34,.008),(.345,.021),(.86,.019),(.865,.006)],dk,n=12),[stud(m,onL('fore'+s,pi/2*g+a,.55,.020)@RX(pi/2),.0060,zone=None,paint=go,seg=6,hang=h_limb('fore'+s)) for a in(-.8,0,.8)]));return m.finish()
def a_coat_studded():
    m=Suit('a_coat_studded',neck=1);lt=tone(0x3a3034,nz=.08);st=met(0xb8c0c8);sh=cloth(0x5a4a4a);coat(m,lt,d=.018,sk=(.78,.56,.178,.216),wav=.01,cuffv=.60);m.neck=1;collar(m,lt,r=.094,y0=1.11,y1=1.20,gap=.22,flare=.012)
    studsT(m,[(TAU*(k+.5*(i%2))/16,1.045-.037*i) for i in range(7) for k in range(16)],.019,.0072,st);H=h_skirt(cl=.25,leg=.55);[stud(m,frame(Sx(TAU*(k+.5*(i%2))/16,y,r),V3(math.sin(TAU*(k+.5*(i%2))/16),.1,math.cos(TAU*(k+.5*(i%2))/16)))@RX(pi/2),.0072,zone=None,paint=st,seg=7,hang=H) for i,(y,r) in enumerate(((.735,.189),(.685,.198),(.635,.206),(.585,.213))) for k in range(16)]
    beltT(m,.795,.036,.034,tone(0x5a4030));buckle(m,0,.795,.036,.019,st);beltT(m,.748,.026,.040,tone(0x5a4030));strapT(m,-.8,-.55,None,d=.028,w=.013,buck=st);strapT(m,.8,.55,None,d=.028,w=.013,buck=st)
    both2(lambda s,g:(pauldron(m,s,((.074,.026,.050,.110),(.034,-.012,.102,.122),(-.004,-.044,.116,.124)),lt,st,ed=.0040),[stud(m,Matrix.Translation(onA(s,r*math.cos(a),y,r*math.sin(a)))@RY(-a if g>0 else a+pi)@RZ(-pi/2),.0062,zone=None,paint=st,seg=6,hang=H_SH_(s)) for r,y in((.112,.006),(.124,-.026)) for a in(-1.3,-.65,0,.65,1.3)]));return m.finish()
def a_coat_hunter():
    m=Suit('a_coat_hunter',neck=1);gr=cloth(0x4e6a38,.76,1.18);lt=tone(0x7a5230,nz=.08);dk=tone(0x4e3420);F=(0xb89a70,0x9a7c54,0xcab48c);coat(m,gr,d=.012,sk=(.78,.50,.176,.234),wav=.03,cuffv=.94);m.neck=1;vest(m,lt,dk,a=.20,d=.022,y0=.64,r1=.216);laces(m,(1.02,.965,.91,.855),.21,.027,cloth(0xd8c490))
    hooddown(m,gr,lining(0x3a5028),y=1.115);mantle(m,gr,lining(0x3a5028),gap=.40,y0=1.055,reach=.300);r=random.Random(3)
    [ribbon(m,[Sx(t,.640,.218),Sx(t,.600,.226),Sx(t+r.uniform(-.05,.05),.555,.234)],.0090,(0x7a5230,0x8a6238)[k%2],t=.002,hang=h_skirt(cl=.4,leg=.55)) for k,t in enumerate([lerp(.24,TAU-.24,q/25) for q in range(26)])]
    strapT(m,-1.05,.95,None,d=.036,w=.019,h=0x4e3420,buck=BR());strapT(m,pi-.95,pi+1.05,None,d=.036,w=.019,h=0x4e3420);beltT(m,.795,.042,.036,dk);buckle(m,0,.795,.038,.021,BR());pouch(m,-.85,tone(0x6a4628));M=onT(1.15,.80,.046);m.lathe([(.007,-.0),(.012,.02),(.014,.05),(.010,.052)],8,lt,M=M@RZ(pi)@TR(0,-.01,0));m.lathe([(.0075,0),(.0085,.03),(.009,.036),(0,.038)],7,bone,M=M@TR(0,.008,0))
    both2(lambda s,g:(furL(m,'fore'+s,.80,.012,.040,F,n=11,out=.5),limb(m,'fore'+s,[(.20,.014),(.205,.022),(.72,.020),(.725,.012)],lt,n=12),[hoopL(m,'fore'+s,v,.0225,.0038,dk,n=12) for v in(.30,.46,.62)]));return m.finish()
def a_coat_dark():
    m=Suit('a_coat_dark',neck=1);bk=tone(0x2e2c3a,nz=.07);b2=tone(0x43405a);lt=tone(0x5a3a4a);st=met(0x9aa4b0);pu=cloth(0x4a2a5a);coat(m,bk,d=.014,sk=(.78,.60,.176,.204),wav=0,cuffv=.94);m.neck=1
    trunk(m,[(lerp(1.06,.80,i/6),.022) for i in range(7)],b2,n=8,a0=.35,a1=1.45);trunk(m,[(lerp(1.06,.80,i/6),.022) for i in range(7)],b2,n=8,a0=-1.45,a1=-.35);[seam(m,lambda y:T_(q*t,y,.022),1.06,.80,6,.0045,lt,seg=5) for q in(1,-1) for t in(.35,1.45)]
    for i,y in enumerate((1.03,.975,.92,.865)):m.tube([T_(-.36,y,.024),T_(0,y-.008,.028),T_(.36,y,.024)],.0062,5,lt,squash=.6);buckle(m,(.12 if i%2 else -.12),y-.006,.030,.011,st)
    R=mring(gap=.0,ks=(0,.3,.6,.85,1),reach=.310,y0=1.03,front=.155,n=32);n=32          # a short cape over the right shoulder only
    J=[j for j in range(n+1) if math.sin(TAU*j/n)<.25];J=sorted(J,key=lambda j:(j-n*3/4+n/2)%n);m.loft([[r[j%n]+V3(0,-.09*sstep(.2,1,-math.sin(TAU*j/n))*q,0) for j in J] for r,q in zip(R,(0,.1,.4,.8,1.25))],pu,caps=False,closed=False,hang=h_mantle,angle=50,orient='T');m.loft([[r[j%n]*1.0+V3(0,-.09*sstep(.2,1,-math.sin(TAU*j/n))*q-.006,0) for j in J] for r,q in zip(R[::-1],(1.25,.8,.4,.1,0))],lining(0x2e1a3a),caps=False,closed=False,hang=h_mantle,angle=50)
    m.loft([neckring(m,1.09,.135),neckring(m,1.13,.132),neckring(m,1.165,.120),neckring(m,1.195,.128),neckring(m,1.19,.112)],pu,caps=False,hang=h_neck,angle=45,orient='T')
    beltT(m,.795,.036,.030,lt);buckle(m,0,.795,.032,.018,st);P=[Sx(t,.755-.028*math.sin(t+.6),.196) for t in[TAU*i/24 for i in range(25)]];m.tube(P,.0085,6,lt,squash=.6,caps=False,hang=H_TAS)
    for k,t in enumerate((.50,.66,.82)):M=onT(t,.955,.032,roll=.5);m.box((.018,.055,.008),tone(0x3a2430),bevel=.002,segs=1,M=M);m.tube([M@V3(0,.028,.004),M@V3(0,.060,.004)],.0055,6,st)
    for q in(1,-1):panel(m,q*.9-.34,q*.9+.34,.775,.44,.196,.240,bk,lt,n=4,rows=4,t=.006,tip=.03,hang=h_skirt(cl=.4,leg=.62),er=.0042)
    both2(lambda s,g:([ribbon(m,[L_('fore'+s,a*1.0+k*.5,v+.10*a/TAU,.016) for a in[TAU*i/10 for i in range(11)]],.012,0x5a566e,hang=h_limb('fore'+s),t=.002) for k,v in enumerate((.18,.34,.50,.66,.80))],pauldron(m,s,((.070,.020,.052,.108),(.028,-.022,.100,.118)),b2,lt,ed=.0040) if g>0 else None));return m.finish()
def a_coat_plains():
    m=Suit('a_coat_plains',neck=1);p=cloth(0x3a6ab0,.76,1.16);tr=cloth(0xf0c850);tr2=cloth(0xc83a2a);coat(m,p,d=.016,sk=(.78,.26,.180,.276),wav=.045,fold=7,cuffv=.96,bell=.010);m.neck=1;rows_n=16
    W=lambda u:(lerp(.06,1.35,u**1.3),lerp(1.058,.975,u))          # the flap that crosses to the right side and buttons there
    m.loft([[T_(-W(u)[0],W(u)[1]+o,.027+.003*(abs(o)<.01)) for u in[i/14 for i in range(15)]] for o in(.018,.006,-.006,-.018)],tr,caps=False,closed=False,orient='T');m.loft([[T_(-W(u)[0],W(u)[1]+o,.028) for u in[i/14 for i in range(15)]] for o in(-.018,-.030)],tr2,caps=False,closed=False,orient='T');trunk(m,[(lerp(.975,.80,i/6),.0275) for i in range(7)],tr,n=3,a0=-1.44,a1=-1.26)
    [ball(m,.0098,met(0xe0b050),M=Matrix.Translation(T_(-t,y,.035)),seg=7,rows=5) for t,y in((.12,1.052),(.60,1.030),(1.10,.995),(1.35,.94),(1.35,.88))];m.loft([neckring(m,1.10,.120),neckring(m,1.135,.104),neckring(m,1.19,.106),neckring(m,1.186,.095)],tr,caps=False,hang=h_neck,orient='T',angle=45)
    sash(m,.800,.090,.032,cloth(0xe8762a),knot=.9,tails=.26,ends=0xe8762a);H=h_skirt(cl=.25,leg=.55);bandS(m,.300,.272,.046,tr,wav=.045,fold=7,yr=(.78,.26),hang=H);bandS(m,.332,.267,.010,tr2,wav=.045,fold=7,yr=(.78,.26),hang=H);M=onT(-.75,.775,.050);m.lathe([(.0,-.055),(.0085,-.050),(.0095,.030),(.0,.034)],8,met(0xd8dce0),M=M)
    both2(lambda s,g:(limb(m,'fore'+s,[(.66,.024),(.665,.030),(.95,.030),(.955,.018)],tr,n=12),hoopL(m,'fore'+s,.66,.029,.0055,tr2,n=12),[tubeT(m,lambda u:onA(s,.115*math.cos(lerp(-1.1,1.1,u))-.004,.022+.020*math.cos(u*TAU*1.5),.108*math.sin(lerp(-1.1,1.1,u))),12,.0050,tr,hang=H_SH_(s))]));return m.finish()

def a_coat_storm():
    m=Suit('a_coat_storm',neck=1);yl=cloth(0xd8a62a,.76,1.16);nv=cloth(0x2a3a5a);br=met(0xe8c060);coat(m,yl,d=.020,sd=.014,sk=(.78,.24,.184,.292),wav=.03,fold=7,cuffv=.94,bell=.006);m.neck=1
    A=(1.62,TAU-1.62);R=mring(ks=(0,.2,.45,.75,1),reach=.318,y0=1.020,front=.178,bump=.050,n=32);m.loft(R,yl,caps=False,hang=h_mantle,angle=50,orient='T');m.loft([R[-1],mring(ks=(1,),reach=.318,y0=1.020,front=.178,bump=.050,n=32,o=-.006,dy=-.004)[0],mring(ks=(.75,),reach=.318,y0=1.020,front=.178,bump=.050,n=32,o=-.005,dy=-.010)[0]],nv,caps=False,hang=h_mantle);P=R[-1];m.tube(P+[P[0]],.0052,5,nv,caps=False,hang=h_mantle)
    m.loft([neckring(m,1.125,.128),neckring(m,1.16,.118),neckring(m,1.215,.140),neckring(m,1.212,.126),neckring(m,1.16,.104)],nv,caps=False,hang=h_neck,angle=45,orient='T');H=h_skirt(cl=.25,leg=.55)
    m.tube([T_(.16,y,.021) for y in(1.02,.95,.88,.80)]+[Sx(.16,y,lerp(.186,.292,((.78-y)/.54)**.9)+.002) for y in(.74,.62,.48,.34,.25)],.0052,5,nv,hang=lambda co:h_trunk(co) if co.y>.79 else H(co))
    for y in(.985,.915,.845):[(m.lathe([(.0145,-.002),(.0150,.004),(.010,.007),(0,.006)],10,br,M=onT(t,y,.022)@RX(pi/2),angle=30)) for t in(.38,-.12)]
    [m.lathe([(.0145,-.002),(.0150,.004),(.010,.007),(0,.006)],10,br,M=frame(Sx(t,y,r),V3(math.sin(t),.15,math.cos(t)))@RX(pi/2),angle=30,hang=H) for y,r in((.70,.203),(.61,.221)) for t in(.34,-.10)]
    beltT(m,.795,.034,.028,nv);buckle(m,.10,.795,.032,.017,br);[panel(m,t-.24,t+.24,.66,.585,.222,.232,yl,nv,n=3,rows=2,t=.008,hang=H,er=.0036) for t in(.95,-.75)];bandS(m,.268,.288,.020,nv,wav=.03,fold=7,yr=(.78,.24),hang=H)
    both2(lambda s,g:(hoopL(m,'fore'+s,.80,.020,.0055,nv,n=12),stud(m,onL('fore'+s,pi/2*g,.80,.026)@RX(pi/2),.0095,zone=None,paint=br,hang=h_limb('fore'+s))));return m.finish()
def a_coat_canyon():
    m=Suit('a_coat_canyon',neck=1);sh=cloth(0xd8c8a4);coat(m,sh,d=.004,sd=.006,sk=(.78,.56,.170,.206),wav=.02,cuffv=.94);m.neck=1;N=40
    def R(k,o=0,dy=0):          # a blanket with a hole for the head, hanging in two points
        Q=[]
        for j in range(N):
            t=TAU*j/N;s_,c_=math.sin(t),math.cos(t);w=abs(s_)**1.5;yb=lerp(.640,.800,w)-.055*abs(c_)**6;y=lerp(1.165,yb,k**lerp(.95,1.9,w))+.080*w*math.sin(pi*min(1,k*1.25))*(1 if k<.8 else 0);rx=lerp(.100,.366,k**.58);rz=lerp(.096,.232,min(1,k/.17)**.6);Q.append(V3(s_*(rx+o),y+dy,c_*(rz+o)))
        return Q
    HG=lambda co:(2,'spine','spine',0,0) if abs(co.x)<.165 else (2,'armL' if co.x>0 else 'armR','spine',.55,0);ks=[0,.07,.16,.27,.38,.49,.60,.71,.82,.91,1];cs=[srgb(q) for q in(0xb8402a,0xb8402a,0xe8c878,0xb8402a,0x2f7a78,0xe8c878,0x2f7a78,0xb8402a,0xe8c878,0x5a2a2a)]
    for i in range(10):c=cs[i];m.loft([R(ks[i]),R(ks[i+1])],lambda co,n,t,c=c:np.minimum(1,c*lerp(.80,1.12,sstep(-.7,.8,n.y*.35+n.z*.35+n.x*.25))*(1+.04*noise(co,40))),caps=False,hang=HG,angle=60,orient='T')
    m.loft([R(1),R(1,-.006,-.002),R(.6,-.008,-.004),R(.2,-.008,-.004)],lining(0x5a2a2a),caps=False,hang=HG)
    P=R(.545,.004);Z=[p+V3(0,.012*(1 if j%2 else -1),0) for j,p in enumerate(P)];m.tube(Z+[Z[0]],.0055,5,hexc(0xf4ecd4),caps=False,hang=HG)
    P=R(1);[ribbon(m,[p,p+V3(p.x*.02,-.024,p.z*.02),p+V3(p.x*.03,-.046,p.z*.03)],.0062,(0xe8c878,0xb8402a)[j%2],t=.002,hang=HG) for j,p in enumerate(P)]
    m.loft([neckring(m,1.13,.118),neckring(m,1.165,.104),neckring(m,1.185,.110),neckring(m,1.18,.094)],cloth(0x5a2a2a),caps=False,hang=h_neck,orient='T');beltT(m,.795,.044,.022,tone(0x4a2e1c));buckle(m,0,.795,.026,.024,BR())
    both2(lambda s,g:limb(m,'fore'+s,[(.56,.010),(.565,.019),(.90,.017),(.905,.008)],tone(0x6a4228),n=12));return m.finish()
def a_coat_sky():
    m=Suit('a_coat_sky',neck=1);wh=cloth(0xf0ece0,.82,1.08);lt=tone(0xa87848);bl=cloth(0x5a9ad8);br=met(0xe0b858);r=random.Random(5);coat(m,wh,d=.012,sk=(.78,.54,.174,.216),wav=.03,cuffv=.94);m.neck=1;vest(m,lt,tone(0x6a4628),a=.14,d=.022,y0=.68,r1=.206)
    for y in(1.03,.97,.91,.85):m.tube([T_(-.17,y,.027),T_(.17,y,.027)],.0055,5,tone(0x6a4628),squash=.6);stud(m,onT(.13,y,.031)@RX(pi/2),.0060,zone=None,paint=br)
    m.loft([neckring(m,1.085,.158,.150),neckring(m,1.13,.150,.144),neckring(m,1.175,.126),neckring(m,1.21,.128),neckring(m,1.205,.108)],bl,caps=False,orient='T',angle=50,hang=lambda co:h_neck(co) if math.hypot(co.x,co.z)<.13 else (2,'spine','spine',0,0));H=lambda co:(2,'spine','spine',0,0)
    P=[V3(-.10,1.12,-.13),V3(-.13,1.03,-.20),V3(-.12,.90,-.235),V3(-.16,.76,-.27)];ribbon(m,P,.026,0x5a9ad8,t=.003,hang=h_cape(.7));P=[V3(-.04,1.12,-.14),V3(-.05,1.02,-.205),V3(-.02,.90,-.23),V3(-.05,.80,-.26)];ribbon(m,P,.022,0x3a7ac0,t=.003,hang=h_cape(.7))
    for q in(1,-1):          # wings folded against the back: a glider's rig
        S=[T_(pi-q*.35,1.00,.035),T_(pi-q*.75,1.08,.075),T_(pi-q*1.05,1.02,.120)];m.tube(S,lambda u:.0095*(1-.4*u),6,tone(0x8a5a30));m.tube([S[2],S[2]+V3(q*.02,-.17,-.02)],.0065,6,tone(0x8a5a30),hang=H)
        for i in range(7):u=i/6;p=S[0].lerp(S[1],u*2) if u<.5 else S[1].lerp(S[2],u*2-1);feather(m,Matrix.Translation(p+V3(0,.004,-.004*i))@RY(pi-q*(.45+.35*u))@RZ(pi+q*(.05+.10*u))@RX(-.10),.23+.10*u,.030,(0xf8f8fc,0xe4ecf8,0x8abce8),t=.003,n=6,hang=H)
        P=[T_(q*.42,.80,.030),T_(q*.40,.93,.030),T_(q*.55,1.055,.034),V3(q*.132,1.150,.0),T_(pi-q*.5,1.055,.034),T_(pi-q*.35,.93,.030)];ribbon(m,spline(P,3),.013,0x6a4628,t=.004);m.box((.034,.030,.007),br,bevel=.002,segs=1,M=onT(q*.41,.90,.037))
    beltT(m,.795,.042,.034,tone(0x6a4628));buckle(m,0,.795,.036,.020,br);both2(lambda s,g:(limb(m,'fore'+s,[(.34,.012),(.345,.022),(.88,.020),(.885,.010)],lt,n=12),[hoopL(m,'fore'+s,v,.0225,.0036,tone(0x6a4628),n=12) for v in(.44,.60,.76)],[feather(m,onL('fore'+s,pi/2*g+pi*0+a,.30,.020)@RZ(pi*0)@RX(.25),.085,.014,(0xf8f8fc,0xe4ecf8,0x8abce8),t=.003,n=5,hang=h_limb('fore'+s)) for a in(-.35,0,.35)]));return m.finish()
def a_coat_fen():
    m=Suit('a_coat_fen',neck=1);sk_=cloth(0x5a6048,.76,1.2);rc=((0xb8a45a,0x9a8a44),(0xc8b468,0xa8964c),(0xa8944e,0x7a7a3a));rp=grain(0x7a6a3a,0xa89458,300);coat(m,sk_,d=.010,sk=(.78,.50,.172,.224),wav=.02,cuffv=.94);m.neck=1;r=random.Random(8)
    HG=lambda co:(2,'spine','spine',0,0) if abs(co.x)<.165 else (2,'armL' if co.x>0 else 'armR','spine',.55,0)
    m.loft(mring(ks=(0,.25,.5,.75,1),reach=.300,y0=1.045,front=.140),sk_,caps=False,hang=h_mantle,angle=50,orient='T')
    for row,(q,L,n,o) in enumerate(((.98,.300,34,.02),(.66,.250,30,.02),(.34,.190,24,.018),(.10,.120,18,.014))):          # a rain-cape of reed, four courses deep
        for i,p in enumerate(mring(ks=(q,),reach=.300,y0=1.045,front=.140,n=n)[0]):
            d=V3(p.x,0,p.z).normalized();l=L*r.uniform(.86,1.10);a,b=rc[(i+row)%3];j=V3(r.uniform(-.012,.012),0,r.uniform(-.012,.012));w=.0135;P=[p,p+d*(o+.012)+V3(0,-l*.32,0),p+d*(o+.024)+V3(0,-l*.68,0)+j*.5,p+d*(o+.030)+V3(0,-l,0)+j];sd=V3(d.z,0,-d.x);R=[[c-sd*w*k,c+d*.003,c+sd*w*k,c-d*.002] for c,k in zip(P,(1,1,.85,.25))];A,B=srgb(a),srgb(b);m.loft(R,lambda co,n_,t,A=A,B=B:(A if t%4 in(0,1) else B)*lerp(.82,1.12,sstep(-.5,.8,n_.y+n_.z*.4)),hang=HG if q<.9 else HG,angle=30,ao=.5)
    m.loft([neckring(m,1.125,.124),neckring(m,1.16,.112),neckring(m,1.185,.116),neckring(m,1.18,.098)],sk_,caps=False,hang=h_neck,orient='T');m.tube([p for p in neckring(m,1.165,.118)]+[neckring(m,1.165,.118)[0]],.0085,6,rp,caps=False,hang=h_neck);m.tube([V3(-.03,1.155,.125),V3(-.02,1.08,.165),V3(-.028,1.01,.175)],.0055,5,rp,hang=h_neck);m.tube([V3(.03,1.155,.125),V3(.022,1.07,.168),V3(.018,1.0,.176)],.0055,5,rp,hang=h_neck)
    beltT(m,.795,.036,.020,rp);[m.lathe([(0,-.020),(.013,-.012),(.015,.004),(.009,.016),(.010,.022)],8,tone(c),M=onT(t,.765,.038)) for t,c in((.55,0x7a5a38),(.80,0x4a6a4a),(-.7,0x8a6a40))];both2(lambda s,g:[hoopL(m,'fore'+s,v,.015,.0062,rp,n=12) for v in(.40,.54,.68,.82)]);return m.finish()
def plaid(a,b,c,k=52):
    A,B,C_=srgb(a),srgb(b),srgb(c)
    def f(co,n,t): u=math.atan2(co.x,co.z)*7;v=co.y*k;x=(math.sin(u)>.45)+(math.sin(v)>.45);q=A if x==0 else B if x==1 else C_;return np.minimum(1,q*lerp(.80,1.10,sstep(-.6,.8,n.y*.35+n.z*.4+n.x*.2)))
    return f
def a_coat_shire():
    m=Suit('a_coat_shire',neck=1);sh=cloth(0xf0e6cc,.82,1.06);ck=(0x9a4a2e,0x6a2e22,0xe0b060);lt=tone(0x8a5c34,nz=.07);dk=tone(0x5a3a20);under(m,sh,.012);yoke(m,1.075,.012,sh,neck=.098,ny=1.135);rolled(m,sh);skirt(m,[(.79,.172),(.66,.196),(.575,.208),(.573,.198)],sh,n=24,wav=.02)
    n=44;a=.10;d=.021;KC=[srgb(q) for q in ck]
    for i in range(14):trunk(m,[(lerp(1.075,.79,i/14),d),(lerp(1.075,.79,(i+1)/14),d)],lambda co,nn,t,i=i:KC[(t//2%2)+(i//2%2)]*lerp(.80,1.10,sstep(-.6,.8,nn.y*.35+nn.z*.4+nn.x*.2)),n=n,a0=a,a1=TAU-a,angle=60);A=[a+(TAU-2*a)*j/n for j in range(n+1)];Y=[[T_(t,1.075,d) for t in A],[T_(t,1.075,d).lerp(V3(math.sin(t)*.112,1.138,math.cos(t)*.106),.5)+V3(0,.008,0) for t in A],[V3(math.sin(t)*.112,1.134,math.cos(t)*.106) for t in A]];[m.loft(Y[i:i+2],lambda co,nn,t,i=i:KC[(t//2%2)+(1-i)]*lerp(.80,1.10,sstep(-.6,.8,nn.y*.35+nn.z*.4+nn.x*.2)),caps=False,closed=False,hang=lambda co:h_neck(co) if math.hypot(co.x,co.z)<.14 else (0,'spine','spine',0,0),angle=50,orient='T') for i in(0,1)]
    collar(m,sh,r=.094,y0=1.10,y1=1.180,gap=.42,flare=.030);[m.lathe([(.0095,-.002),(.010,.003),(.006,.006),(0,.005)],9,met(0xc8a050),M=onT(.02,y,.027)@RX(pi/2)) for y in(1.035,.985,.935,.885)]
    H=h_skirt(cl=.3,leg=.6);panel(m,-.92,.92,.800,.315,.198,.264,lt,dk,n=12,rows=7,t=.007,hang=H,er=.0050);trunk(m,[(.94,.026),(.88,.028),(.80,.030)],lt,n=10,a0=-.46,a1=.46);m.tube([T_(t,.94,.028) for t in[lerp(-.46,.46,i/8) for i in range(9)]],.0050,5,dk)          # a farrier's apron
    for q in(1,-1):ribbon(m,spline([T_(q*.44,.935,.030),T_(q*.52,1.03,.030),V3(q*.130,1.148,.02),V3(q*.128,1.146,-.04),T_(pi+q*.30,1.0,.030),T_(pi+q*.9,.82,.032)],3),.0105,0x5a3a20,t=.003)
    beltT(m,.798,.030,.040,dk,n=28);panel(m,.18,.74,.655,.560,.226,.238,lt,dk,n=4,rows=2,t=.010,hang=H,er=.0038);m.tube([Sx(.42,.70,.235),Sx(.44,.64,.238)],.0068,6,tone(0xb08a50),hang=H);m.box((.030,.022,.018),met(0x8a9298),bevel=.003,segs=1,M=Matrix.Translation(Sx(.42,.712,.236)),hang=H);return m.finish()
def a_coat_sands():
    m=Suit('a_coat_sands',neck=1);ln=cloth(0xe8d8b0,.80,1.08);l2=cloth(0xd0b684,.80,1.10);tq=cloth(0x2f9a96);go=met(0xf0b83a);coat(m,ln,d=.010,sk=(.78,.36,.174,.258),wav=.05,fold=9,cuffv=.94,bell=.022);m.neck=1
    for k in range(5):          # wound cloth, crossing left and right
        for q in(1,-1):
            y0=1.055-.050*k;P=[[T_(q*lerp(-1.5,1.5,u),lerp(y0,y0-.085,u)+o,.018+.0035*((k+(q>0))%2)+dd) for u in[i/12 for i in range(13)]] for o,dd in((.026,-.006),(.022,.002),(0,.005),(-.022,.002),(-.026,-.006))];m.loft(P,ln if (k+(q>0))%2 else l2,caps=False,closed=False,orient='T',angle=50)
            P=[[T_(pi+q*lerp(-1.7,1.7,u),lerp(y0,y0-.060,u)+o,.018+.0035*((k+(q>0))%2)+dd) for u in[i/12 for i in range(13)]] for o,dd in((.026,-.006),(.022,.002),(0,.005),(-.022,.002),(-.026,-.006))];m.loft(P,ln if (k+(q>0))%2 else l2,caps=False,closed=False,orient='T',angle=50)
    m.loft([neckring(m,1.065,.186,.176),neckring(m,1.10,.186,.176),neckring(m,1.135,.160,.154),neckring(m,1.165,.146,.142),neckring(m,1.20,.134),neckring(m,1.195,.112)],lambda co,n,t:tq(co,n,t)*(1+.07*math.sin(co.y*170+math.atan2(co.x,co.z)*2)),caps=False,orient='T',angle=40,hang=lambda co:(2,'spine','spine',0,0));ribbon(m,[V3(-.10,1.10,-.165),V3(-.13,1.0,-.205),V3(-.11,.88,-.205),V3(-.13,.74,-.225)],.032,0x2f9a96,t=.003,hang=h_cape(.7))
    sash(m,.792,.066,.032,cloth(0xb8402a),knot=-.6,tails=.20,ends=0xb8402a);P=[Sx(t,.752-.010*math.sin(t*5),.200) for t in[TAU*i/30 for i in range(31)]];m.tube(P,.0042,5,go,caps=False,hang=H_TAS);[m.lathe([(.0125,-.002),(.0130,.002),(.009,.003),(0,.0025)],9,go,M=frame(Sx(t,.733-.010*math.sin(t*5),.204),V3(math.sin(t),.1,math.cos(t)))@RX(pi/2),hang=H_TAS,angle=30) for t in[TAU*k/20 for k in range(20)]]
    both2(lambda s,g:([ribbon(m,[L_('fore'+s,a+k*.4,v+.10*a/TAU,.014) for a in[TAU*i/10 for i in range(11)]],.012,(0xd0b684,0xe8d8b0)[k%2],hang=h_limb('fore'+s),t=.002) for k,v in enumerate((.18,.32,.46))],hoopL(m,'arm'+s,.62,.018,.0062,go)));return m.finish()
def a_coat_peaks():
    m=Suit('a_coat_peaks',neck=1);hd=tone(0xa87a50,nz=.07);W=(0xf4ecdc,0xe8dcc4,0xfaf6ec);bl=cloth(0x2f6a8a);coat(m,hd,d=.020,sd=.016,sk=(.78,.40,.184,.256),wav=.01,cuffv=.94);m.neck=1;H=h_skirt(cl=.25,leg=.55)
    def wool(pts,r_=.017,sd=3,hang=None):          # curls of fleece where the skin is turned back
        r=random.Random(sd)
        for i,p in enumerate(pts):ball(m,r_*r.uniform(.85,1.2),hexc(W[i%3]),M=Matrix.Translation(p),seg=7,rows=5,hang=hang)
    wool([T_(t,y,.022) for t,y in[(.02+.05*math.sin(k*2),1.06-.030*k) for k in range(9)]],.018,2);wool([Sx(.04,lerp(.75,.43,k/8),lerp(.192,.252,k/8)) for k in range(9)],.017,3,H);wool([Sx(TAU*k/34,.408,.258) for k in range(34)],.0205,4,H)
    for q in(1,-1):wool([T_(q*lerp(.10,.75,k/7),lerp(1.055,.965,(k/7)**.8),.024) for k in range(8)],.016,5+q)
    wool([p for p in neckring(m,1.150,.130,None,20)],.026,7,h_neck);wool([p for p in neckring(m,1.185,.128,None,20)],.024,8,h_neck);m.loft([neckring(m,1.10,.130),neckring(m,1.16,.116),neckring(m,1.19,.116),neckring(m,1.186,.098)],hd,caps=False,hang=h_neck,orient='T')
    for y in(.96,.90,.84):m.tube([T_(-.20,y,.026),T_(.12,y,.034)],.0050,5,tone(0x4a2e1c));m.lathe([(0,-.022),(.0075,-.014),(.0085,0),(.0075,.014),(0,.022)],7,bone,M=onT(.15,y,.038)@RZ(.2))
    sash(m,.795,.048,.036,bl,knot=.8,tails=.16,ends=0x2f6a8a);[tubeT(m,lambda u:Sx(u*TAU,.50+.012*math.sin(u*TAU*12),.240),48,.0045,cloth(0xb83a2a),hang=H),tubeT(m,lambda u:Sx(u*TAU,.52,.236),32,.0040,bl,hang=H)]
    both2(lambda s,g:(wool([L_('fore'+s,TAU*k/11,.86,.018) for k in range(11)],.0175,9,h_limb('fore'+s)),[tubeT(m,lambda u:L_('arm'+s,u*TAU,.62+.03*math.sin(u*TAU*6),.0175),24,.0038,cloth(0xb83a2a),hang=h_limb('arm'+s))]));return m.finish()
def a_coat_under():
    m=Suit('a_coat_under',neck=1);sl=lambda co,n,t:np.minimum(1,lerp(srgb(0x8a90c0),srgb(0xe8f0ff),sstep(-.4,.9,n.y*.5+n.z*.45+n.x*.3+.10*math.sin(co.y*60+co.x*20))));dk=cloth(0x2e2c48,.76,1.25);gl=hexc(0x7af0f0);coat(m,dk,d=.010,sk=(.78,.50,.172,.226),wav=.03,cuffv=.94);m.neck=1
    for k in range(5):
        for q in(1,-1):y0=1.05-.046*k;P=[[T_(q*lerp(-1.3,1.3,u),lerp(y0,y0-.13,u)+o,.016+.003*((k+(q>0))%2)+dd) for u in[i/12 for i in range(13)]] for o,dd in((.012,-.004),(.009,.002),(-.009,.002),(-.012,-.004))];m.loft(P,sl,caps=False,closed=False,orient='T',angle=50);P=[[T_(pi+q*lerp(-1.9,1.9,u),lerp(y0,y0-.13,u)+o,.016+.003*((k+(q>0))%2)+dd) for u in[i/12 for i in range(13)]] for o,dd in((.012,-.004),(.009,.002),(-.009,.002),(-.012,-.004))];m.loft(P,sl,caps=False,closed=False,orient='T',angle=50)
    M=onT(0,.965,.036);ball(m,.021,met(0x3a3450,.7,1.6),M=M@TR(0,-.010,0)@Matrix.Diagonal((1,1.2,.6,1)),seg=10,rows=7);ball(m,.013,met(0x3a3450,.7,1.6),M=M@TR(0,.018,.002),seg=8,rows=6);gem(m,M@TR(0,-.010,.010),.010,0x1a8a9a,0xa8ffff);[m.tube([M@V3(q*.010,y0,.002),M@V3(q*.040,y0+dy,.010),M@V3(q*.056,y0+dy*2.6-.010,-.002)],.0030,5,met(0x3a3450,.7,1.6)) for q in(1,-1) for y0,dy in((.012,.016),(.006,.006),(-.002,-.006),(-.008,-.016))]
    m.loft([neckring(m,1.10,.128),neckring(m,1.14,.122),neckring(m,1.185,.116),neckring(m,1.21,.124),neckring(m,1.205,.106)],sl,caps=False,hang=h_neck,orient='T',angle=50);beltT(m,.795,.044,.030,sl);r=random.Random(4);H=h_skirt(cl=.5,leg=.55)
    for k in range(18):t=TAU*k/18;L=.20+.12*r.random();P=[Sx(t,.78,.186),Sx(t+.04,.78-L*.5,.216),Sx(t+r.uniform(-.06,.06),.78-L,.236)];ribbon(m,P,.013,(0xc8d0f0,0xa0a8d8,0xe8f0ff)[k%3],t=.002,hang=H);ball(m,.0080,gl,M=Matrix.Translation(P[2]),seg=6,rows=4,ao=0,hang=H) if k%2 else None
    both2(lambda s,g:([ribbon(m,[L_('arm'+s,a+k*.5,v+.10*a/TAU,.017) for a in[TAU*i/10 for i in range(11)]],.013,(0xc8d0f0,0xa0a8d8)[k%2],hang=h_limb('arm'+s),t=.002) for k,v in enumerate((.10,.28,.46,.64))],[ribbon(m,[L_('fore'+s,a+k*.5,v+.08*a/TAU,.015) for a in[TAU*i/10 for i in range(11)]],.011,(0xc8d0f0,0xa0a8d8)[k%2],hang=h_limb('fore'+s),t=.002) for k,v in enumerate((.30,.46,.62,.78))],[ball(m,.0095,gl,M=Matrix.Translation(onA(s,.050+.05*math.cos(a),.060-.02*abs(a),.060*math.sin(a))),seg=7,rows=5,ao=0,hang=H_SH_(s)) for a in(-.9,0,.9)]));return m.finish()
def a_coat_river():
    m=Suit('a_coat_river',neck=1);bk=cloth(0x26343c,.76,1.3);rd=cloth(0xb82e28);go=cloth(0xf0c050);wh=cloth(0xf0ead8);coat(m,bk,d=.014,sk=(.78,.52,.176,.226),wav=.02,cuffv=.70 if 0 else .94,bell=.004);m.neck=1
    for q in(1,-1):          # crossed collar
        P=[[T_(-q*lerp(-.55,.95,u),lerp(1.085,.815,u)+o,.022+(.004 if q>0 else 0)) for u in[i/12 for i in range(13)]] for o in(.024,-.024)];m.loft(P,rd,caps=False,closed=False,orient='T');P=[[T_(-q*lerp(-.55,.95,u),lerp(1.085,.815,u)+o,.0225+(.004 if q>0 else 0)) for u in[i/12 for i in range(13)]] for o in(.034,.026)];m.loft(P,wh,caps=False,closed=False,orient='T')
    m.loft([neckring(m,1.10,.124,.118),neckring(m,1.15,.108),neckring(m,1.175,.110),neckring(m,1.17,.096)],rd,caps=False,hang=h_neck,orient='T');sash(m,.795,.070,.030,rd,knot=.35,tails=.24,ends=0xb82e28);H=h_skirt(cl=.25,leg=.55);bandS(m,.545,.222,.022,go,wav=.02,fold=9,yr=(.78,.52),hang=H)
    P=spline([T_(pi+.95,1.02,.022),T_(pi+.35,1.045,.024),T_(pi-.25,.985,.024),T_(pi+.25,.925,.024),T_(pi-.20,.865,.024),T_(pi-.8,.89,.022)],6);m.tube(P,lambda u:.013*(1-.75*u)+.002,7,go,squash=.6);M=onT(pi+.98,1.02,.026);ball(m,.018,go,M=M@Matrix.Diagonal((1.3,1,.6,1)),seg=8,rows=6);[m.tube([M@V3(-.006,q*.008,.004),M@V3(.020,q*.026,.006)],.0030,4,go) for q in(1,-1)];[m.tube([P[i],P[i]+V3(0,-.024,0)+(P[i]-P[i-1]).normalized()*.016],.0035,4,go) for i in(9,16,22)]          # a river-dragon worked on the back
    both2(lambda s,g:(limb(m,'fore'+s,[(.30,.014),(.305,.021),(.90,.019),(.905,.008)],wh,n=12),[hoopL(m,'fore'+s,v,.0215,.0036,rd,n=12) for v in(.36,.48,.60,.72,.84)],hoopL(m,'arm'+s,.02,.0165,.0050,go) if 0 else None));return m.finish()
