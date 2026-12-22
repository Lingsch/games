from w_tool import *
# ---------- emblems: flat shapes laid on a cover. M: the cover's plane (x right, y up), s: half size ----------
def P_(m,M,O,col,h=.0018,z=0,bev=.0003):plate(m,O,0,h,(col if callable(col) else hexc(col)),M=M@TR(0,0,z),bevel=bev,ao=.3)
def rg(m,M,r,w,col,a0=0,a1=TAU,z=.0012,n=26):m.tube([M@V3(r*math.sin(q),r*math.cos(q),z) for q in[lerp(a0,a1,j/n) for j in range(n+1)]],w,5,hexc(col),angle=60,ao=0)
def ln_(m,M,P,w,col,z=.0012):m.tube([M@V3(x,y,z) for x,y in P],w,5,hexc(col),angle=60,ao=0)
def sm(O,n=3):return outline_full(O,n)
def dsc(r,x=0,y=0,n=18):return [(x+r*math.sin(TAU*i/n),y+r*math.cos(TAU*i/n)) for i in range(n)]
def e_flame(m,M,s,c,h):P_(m,M,sm([(0,-.95*s),(.55*s,-.70*s),(.68*s,-.10*s),(.36*s,.30*s),(.26*s,-.02*s),(.02*s,.98*s),(-.34*s,.34*s),(-.42*s,.02*s),(-.66*s,-.12*s),(-.55*s,-.70*s)],3),c);P_(m,M,sm([(0,-.80*s),(.28*s,-.60*s),(.24*s,-.26*s),(.0,.16*s),(-.22*s,-.26*s),(-.28*s,-.60*s)],3),h,.0026)
def e_hand(m,M,s,c,h):
    P_(m,M,sm([(-.42*s,-.85*s),(.40*s,-.85*s),(.52*s,-.30*s),(.46*s,.10*s),(-.46*s,.10*s),(-.52*s,-.30*s)],2),c)
    for x,l in((-.36,.62),(-.12,.86),(.13,.82),(.36,.60)):P_(m,M,sm([(x*s-.10*s,-.05*s),(x*s+.10*s,-.05*s),(x*s+.10*s,l*s),(x*s-.10*s,l*s)],3),c)
    P_(m,M@TR(.52*s,-.22*s,0)@RZ(-.7),sm([(-.10*s,-.2*s),(.10*s,-.2*s),(.09*s,.42*s),(-.09*s,.42*s)],3),c);P_(m,M,starpts(.24*s,6,.45),h,.0028,0);
def e_wave(m,M,s,c,h):
    for i,(y,k) in enumerate(((.5,1),(.0,.0),(-.5,1))):ln_(m,M,[(lerp(-.85,.85,j/16)*s,(y+.17*math.sin(j/16*TAU*1.5+i*1.6))*s) for j in range(17)],.085*s,c if i!=1 else h)
def e_alter(m,M,s,c,h):rg(m,M,.88*s,.075*s,c);O=[(.72*s*math.sin(TAU*i/3),.72*s*math.cos(TAU*i/3)) for i in range(4)];ln_(m,M,O,.075*s,h);P_(m,M,dsc(.17*s,0,-.02*s),c,.0024)
def e_conj(m,M,s,c,h):
    rg(m,M,.92*s,.06*s,c);rg(m,M,.66*s,.035*s,c)
    P=[(.64*s*math.sin(TAU*i*3/7),.64*s*math.cos(TAU*i*3/7)) for i in range(8)];ln_(m,M,P,.040*s,h)
    for i in range(7):P_(m,M,dsc(.08*s,.80*s*math.sin(TAU*(i+.5)/7),.80*s*math.cos(TAU*(i+.5)/7),10),h,.0022)
def e_leaf(m,M,s,c,h):
    P_(m,M@RZ(-.5),sm([(0,-.72*s),(.50*s,-.25*s),(.46*s,.35*s),(0,.98*s),(-.46*s,.35*s),(-.50*s,-.25*s)],3),c);N=M@RZ(-.5);ln_(m,N,[(0,-1.0*s),(0,.72*s)],.050*s,h,.0024)
    for y in(-.30,.05,.38):
        for q in(-1,1):ln_(m,N,[(0,y*s),(q*.28*s,(y+.22)*s)],.032*s,h,.0024)
def e_skull(m,M,s,c,h):
    P_(m,M,sm([(0,.92*s),(.60*s,.66*s),(.72*s,.12*s),(.46*s,-.30*s),(.40*s,-.80*s),(-.40*s,-.80*s),(-.46*s,-.30*s),(-.72*s,.12*s),(-.60*s,.66*s)],3),c)
    for q in(-1,1):P_(m,M,dsc(.20*s,q*.30*s,.12*s,14),h,.0026)
    P_(m,M,[(0,-.10*s),(.09*s,-.30*s),(-.09*s,-.30*s)],h,.0026)
    for x in(-.20,0,.20):ln_(m,M,[(x*s,-.52*s),(x*s,-.78*s)],.030*s,h,.0022)
def e_sun(m,M,s,c,h):
    P_(m,M,starpts(.96*s,12,.62),c);P_(m,M,dsc(.44*s),h,.0028)
def e_eye(m,M,s,c,h):P_(m,M,sm([(-1.0*s,0),(-.5*s,.40*s),(0,.52*s),(.5*s,.40*s),(1.0*s,0),(.5*s,-.40*s),(0,-.52*s),(-.5*s,-.40*s)],3),c);P_(m,M,dsc(.36*s),h,.0026);P_(m,M,dsc(.16*s),0x1a1420,.0032);[ln_(m,M,[(x*s,y0*s),(x*1.18*s,y1*s)],.045*s,c) for x,y0,y1 in((-.55,.50,.80),(0,.66,.98),(.55,.50,.80))]
def e_knot(m,M,s,c,h):
    for i in range(3):a=TAU*i/3;rg(m,M@TR(.36*s*math.sin(a),.36*s*math.cos(a),0),.48*s,.085*s,c if i else h,z=.0012+.0006*i)
def e_moon(m,M,s,c,h):P_(m,M,[(.82*s*math.sin(q),.82*s*math.cos(q)) for q in[lerp(.5,TAU-.5+0,j/20)+math.pi/2*0+1.2 for j in range(21)]]+[(.30*s*math.sin(1.4)+.56*s*math.sin(q),.30*s*math.cos(1.4)+.60*s*math.cos(q)) for q in[lerp(TAU-.62,.62,j/16)+1.2 for j in range(17)]],c,bev=0);P_(m,M@TR(.42*s,.14*s,0),starpts(.34*s,5,.42),h,.0026)
def e_star(m,M,s,c,h):P_(m,M,starpts(.95*s,4,.30),c);P_(m,M@RZ(math.pi/4),starpts(.55*s,4,.34),h,.0024)
def e_sword(m,M,s,c,h):N=M@RZ(-.6);P_(m,N,[(-.10*s,-.30*s),(.10*s,-.30*s),(.10*s,.78*s),(0,1.0*s),(-.10*s,.78*s)],c);P_(m,N,sm([(-.40*s,-.40*s),(.40*s,-.40*s),(.40*s,-.26*s),(-.40*s,-.26*s)],1),h,.0026);P_(m,N,sm([(-.07*s,-.86*s),(.07*s,-.86*s),(.07*s,-.38*s),(-.07*s,-.38*s)],1),h);P_(m,N,dsc(.13*s,0,-.92*s,12),h,.0026)
def e_swords(m,M,s,c,h):e_sword(m,M,s,c,h);e_sword(m,M@Matrix.Diagonal((-1,1,1,1))@TR(0,0,.0010),s,c,h)
def e_bow(m,M,s,c,h):ln_(m,M,[((.62*math.cos(q)-.40)*s,.92*math.sin(q)*s) for q in[lerp(-1.3,1.3,j/14) for j in range(15)]],.085*s,c);ln_(m,M,[(-.23*s,-.88*s),(-.23*s,.88*s)],.025*s,h);ln_(m,M,[(-.70*s,0),(.80*s,0)],.045*s,h,.0022);P_(m,M,[(.70*s,.16*s),(1.0*s,0),(.70*s,-.16*s)],h,.0026)
def e_hammer(m,M,s,c,h):N=M@RZ(.6);P_(m,N,sm([(-.09*s,-.95*s),(.09*s,-.95*s),(.09*s,.40*s),(-.09*s,.40*s)],1),h);P_(m,N,sm([(-.56*s,.34*s),(.56*s,.34*s),(.56*s,.80*s),(-.56*s,.80*s)],1),c,.0028)
def e_flask(m,M,s,c,h):P_(m,M,sm([(-.14*s,.92*s),(.14*s,.92*s),(.14*s,.25*s),(.62*s,-.45*s),(.52*s,-.85*s),(-.52*s,-.85*s),(-.62*s,-.45*s),(-.14*s,.25*s)],2),c);P_(m,M,sm([(-.42*s,-.32*s),(.42*s,-.32*s),(.50*s,-.52*s),(.42*s,-.76*s),(-.42*s,-.76*s),(-.50*s,-.52*s)],2),h,.0026);P_(m,M,sm([(-.24*s,.88*s),(.24*s,.88*s),(.24*s,1.0*s),(-.24*s,1.0*s)],1),h,.0026)
def e_boot(m,M,s,c,h):P_(m,M,sm([(-.44*s,.90*s),(.16*s,.90*s),(.18*s,.0),(.80*s,-.32*s),(.86*s,-.72*s),(-.46*s,-.72*s),(-.38*s,.0)],2),c);P_(m,M,sm([(-.50*s,-.72*s),(.90*s,-.72*s),(.90*s,-.88*s),(-.50*s,-.88*s)],1),h,.0026);P_(m,M,sm([(-.50*s,.76*s),(.22*s,.76*s),(.22*s,.94*s),(-.50*s,.94*s)],1),h,.0026)
def e_key(m,M,s,c,h):N=M@RZ(-.7);rg(m,N@TR(0,.60*s,0),.28*s,.095*s,c);ln_(m,N,[(0,.32*s),(0,-.92*s)],.095*s,c);ln_(m,N,[(0,-.80*s),(.34*s,-.80*s)],.085*s,h);ln_(m,N,[(0,-.50*s),(.28*s,-.50*s)],.085*s,h)
def e_lamp(m,M,s,c,h):P_(m,M,sm([(-.40*s,-.52*s),(.40*s,-.52*s),(.46*s,.30*s),(-.46*s,.30*s)],1),h,.0022);[P_(m,M,O,c,.0028) for O in([(-.54*s,-.78*s),(.54*s,-.78*s),(.46*s,-.50*s),(-.46*s,-.50*s)],[(-.56*s,.28*s),(.56*s,.28*s),(.18*s,.66*s),(-.18*s,.66*s)])];rg(m,M@TR(0,.80*s,0),.16*s,.045*s,c);[ln_(m,M,[(x*s,-.52*s),(x*1.05*s,.30*s)],.040*s,c,.0024) for x in(-.42,0,.42)]
def e_bubble(m,M,s,c,h):P_(m,M,sm([(-.80*s,.66*s),(.80*s,.66*s),(.86*s,-.20*s),(.10*s,-.32*s),(-.30*s,-.84*s),(-.28*s,-.32*s),(-.86*s,-.20*s)],2),c);[ln_(m,M,[(-.50*s,y*s),(w*s,y*s)],.055*s,h,.0024) for y,w in((.40,.50),(.16,.30),(-.06,.44))]
def e_paw(m,M,s,c,h):P_(m,M,sm([(0,.12*s),(.42*s,-.20*s),(.46*s,-.66*s),(0,-.72*s),(-.46*s,-.66*s),(-.42*s,-.20*s)],3),c);[P_(m,M,dsc(.20*s,x*s,y*s,12),c) for x,y in((-.62,.12),(-.24,.54),(.24,.54),(.62,.12))]
def e_horn(m,M,s,c,h):
    for q in(-1,1):m.tube([M@V3(q*x*s,y*s,.0014) for x,y in((.10,-.70),(.34,-.44),(.40,.0),(.30,.40),(.46,.84))],lambda u:.12*s*(1-.75*u),6,hexc(c),ao=0,angle=60);[m.tube([M@V3(q*x0*s,y0*s,.0014),M@V3(q*x1*s,y1*s,.0014)],lambda u:.075*s*(1-.6*u),6,hexc(h),ao=0) for x0,y0,x1,y1 in((.38,-.20,.80,.10),(.36,.20,.78,.52))]
def e_coin(m,M,s,c,h):P_(m,M,dsc(.86*s,n=26),c);rg(m,M,.68*s,.040*s,h,z=.0022);P_(m,M,starpts(.42*s,5,.45),h,.0026)
def e_note(m,M,s,c,h):P_(m,M@TR(-.36*s,-.62*s,0)@RZ(.35),[(p[0]*1.25,p[1]) for p in dsc(.26*s)],c);ln_(m,M,[(-.10*s,-.56*s),(-.10*s,.78*s),(.44*s,.54*s),(.44*s,.10*s)],.065*s,c);P_(m,M@TR(.20*s,.02*s,0)@RZ(.35),[(p[0]*1.25,p[1]) for p in dsc(.22*s)],h)
def e_shield(m,M,s,c,h):P_(m,M,sm([(-.70*s,.80*s),(0,.92*s),(.70*s,.80*s),(.66*s,-.05*s),(0,-.95*s),(-.66*s,-.05*s)],2),c);P_(m,M,starpts(.42*s,5,.45),h,.0026)
def e_tower(m,M,s,c,h):P_(m,M,[(-.36*s,-.90*s),(.36*s,-.90*s),(.28*s,.36*s),(-.28*s,.36*s)],c);P_(m,M,[(-.46*s,.34*s),(.46*s,.34*s),(0,1.0*s)],h,.0026);P_(m,M,sm([(-.12*s,-.90*s),(.12*s,-.90*s),(.12*s,-.50*s),(-.12*s,-.50*s)],1),h,.0026);P_(m,M,dsc(.10*s,0,.02*s,10),h,.0026)
def e_cat(m,M,s,c,h):P_(m,M,[(-.62*s,.95*s),(-.28*s,.62*s),(.28*s,.62*s),(.62*s,.95*s),(.70*s,.10*s),(.44*s,-.52*s),(0,-.76*s),(-.44*s,-.52*s),(-.70*s,.10*s)],c);[P_(m,M,[(q*.12*s,.10*s),(q*.30*s,.24*s),(q*.48*s,.10*s),(q*.30*s,.0)],h,.0028) for q in(-1,1)];P_(m,M,[(-.08*s,-.22*s),(.08*s,-.22*s),(0,-.32*s)],h,.0026)
def e_wheat(m,M,s,c,h):
    ln_(m,M,[(0,-.95*s),(0,.60*s)],.045*s,h);[P_(m,M@TR(q*.17*s,(-.15+.26*i)*s,0)@RZ(-q*.6),sm([(0,-.20*s),(.11*s,0),(0,.24*s),(-.11*s,0)],2),c) for i in range(4) for q in(-1,1)];P_(m,M@TR(0,.86*s,0),sm([(0,-.20*s),(.11*s,0),(0,.24*s),(-.11*s,0)],2),c)
def e_crown(m,M,s,c,h):P_(m,M,[(-.80*s,-.50*s),(.80*s,-.50*s),(.86*s,.50*s),(.42*s,.02*s),(0,.72*s),(-.42*s,.02*s),(-.86*s,.50*s)],c);[P_(m,M,dsc(.11*s,x*s,y*s,10),h,.0028) for x,y in((-.86,.56),(0,.78),(.86,.56),(-.4,-.28),(0,-.28),(.4,-.28))]
def e_loaf(m,M,s,c,h):P_(m,M,sm([(-.86*s,-.30*s),(-.70*s,.36*s),(0,.52*s),(.70*s,.36*s),(.86*s,-.30*s),(0,-.42*s)],3),c);[ln_(m,M,[(x*s-.08*s,-.02*s),(x*s+.10*s,.34*s)],.055*s,h,.0026) for x in(-.44,0,.44)]
def e_dice(m,M,s,c,h):N=M@RZ(.2);P_(m,N,sm([(-.70*s,-.70*s),(.70*s,-.70*s),(.70*s,.70*s),(-.70*s,.70*s)],1),c,bev=.0006);[P_(m,N,dsc(.13*s,x*s,y*s,10),h,.0026) for x,y in((-.4,-.4),(.4,.4),(0,0),(-.4,.4),(.4,-.4))]
def e_tusk(m,M,s,c,h):[m.tube([M@V3(q*x*s,y*s,.0016) for x,y in((.16,-.60),(.52,-.44),(.70,.05),(.56,.60))],lambda u:.17*s*(1-.80*u),7,hexc(c),ao=0,angle=60) for q in(-1,1)]
def e_light(m,M,s,c,h):P_(m,M,[(-.30*s,-.90*s),(.30*s,-.90*s),(.18*s,.30*s),(-.18*s,.30*s)],c);P_(m,M,[(-.26*s,.30*s),(.26*s,.30*s),(0,.72*s)],h,.0026);[P_(m,M,[(q*.22*s,.42*s),(q*.98*s,.80*s),(q*.98*s,.20*s)],h) for q in(-1,1)]
def e_tally(m,M,s,c,h):
    for g,y in((0,.42),(1,-.36)):[ln_(m,M,[((-.60+.28*i)*s,(y-.28)*s),((-.60+.28*i)*s,(y+.28)*s)],.050*s,c) for i in range(4)];ln_(m,M,[(-.78*s,(y-.22)*s),(.42*s,(y+.22)*s)],.050*s,h,.0020)
SC=dict(blast=(0x8a1f12,0xd8482a,e_flame,0xffa02a,0xffe88a),touch=(0x6a1a3a,0xb8486e,e_hand,0xf4c8b0,0xffe08a),shaping=(0x16407a,0x3a80c8,e_wave,0xa8e4f8,0xffffff),alter=(0x0f5a5a,0x2fa098,e_alter,0xe0c060,0xd8fff0),conj=(0x4a1f7a,0x8a50c8,e_conj,0xe8c8ff,0xffd870),druid=(0x23501f,0x5a9a3a,e_leaf,0xc0e070,0x2f5a24),necro=(0x1c1a24,0x4a4658,e_skull,0xe8e0c8,0x1c1a24),lamp=(0xb89a5a,0xf0dcae,e_sun,0xe89a1a,0xfff4c0),illusion=(0x7a1f7a,0xc85ac0,e_eye,0xf8e0f8,0x5ad8e0),binding=(0x3a4658,0x7c8ca6,e_knot,0xd8e4f0,0xf0c050),myst=(0x1a1c5a,0x444ab0,e_moon,0xf0e8b0,0xb8c8ff))
def tome(sch,t):
    a,b,E,c,h=SC[sch];m=Model(f'tome_{sch}_{t}');k=(.120,.022,.160),(.132,.028,.178),(.146,.036,.196),(.158,.044,.212),(.170,.054,.228);S=k[t];met=(None,None,0x9a9aa8,0xe0a83a,0xffd45a)[t]
    def emb(M):
        s=(.022,.026,.031,.036,.042)[t]
        if t>=3:rg(m,M,s*1.36,.0024,met)
        if t==4:
            rg(m,M,s*1.56,.0014,met)
            for i in range(8):q=TAU*i/8;P_(m,M@TR(s*1.46*math.sin(q),s*1.46*math.cos(q),0),dsc(.0034,n=8),h,.0026)
        E(m,M,s,c,h)
    book(m,S,a,b,corners=met,clasp=met if t>=3 else None,emb=emb,bands=(0,3,3,4,5)[t],strap=None,ribbon=(None,None,None,c,h)[t],worn=t==0)
    if t==0:m.tube([V3((S[0]/2+.0135)*math.cos(q)-.004,S[1]/2+(S[1]/2+.0016)*math.sin(q),S[2]*.30) for q in[TAU*j/20 for j in range(21)]] if 0 else [V3(-S[0]/2-.012,S[1]/2,.0),V3(-S[0]/2-.004,S[1]+.0014,0),V3(S[0]/2,S[1]+.0014,0),V3(S[0]/2+.0018,S[1]/2,0),V3(S[0]/2,-.0,0)][:0] or [V3(S[0]/2+.0015,.0,S[2]*.36),V3(S[0]/2+.0015,S[1]+.0014,S[2]*.36),V3(-S[0]/2-.006,S[1]+.0010,S[2]*.36)],.0018,5,hexc(0xe8d8b0),angle=60)
    if t>=3:
        for x in(-1,1):
            for z in(-1,1):cutgem(m,TR(x*(S[0]/2-.012)+.002,S[1]-.001,z*(S[2]/2-.012)),.0055 if t==3 else .0070,8,lerp_hex(h if sch!='druid' else c,.55),h if sch!='druid' else c,glint=False)
    if t==4:
        y=S[1]+.0008;X,Z=S[0]/2-.024,S[2]/2-.024;ln=[V3(-X,y,-Z),V3(X,y,-Z),V3(X,y,Z),V3(-X,y,Z),V3(-X,y,-Z)];m.tube(ln,.0018,5,hexc(met),ao=0)
    return m.finish(reach=.03)
def scrol(sch,t):
    a,b,E,c,h=SC[sch];m=Model(f'scroll_{sch}_{t}');met=(None,mt(WDc),mt(IR),mt(BR),mt(GD))[t];r=(.013,.015,.017,.019,.021)[t];L=(.130,.145,.155,.165,.175)[t]
    scrollroll(m,TR(0,r+.001+(r*.0),0)@RY(.0),r,L,0xf0e2bc if t<4 else 0xfff4d8,rib=b,wax=None,rod=met)
    M=TR(0,r*2+.0012,0)@RX(-math.pi/2);m.lathe([(r*.62,0),(r*.66,r*.10),(r*.56,r*.22),(0,r*.20)],16,lambda co,n,tt:C(a)*(.95+.5*n.y),M=TR(0,r*2+.0004,0),deform=lambda v,q:v*(1+.06*math.sin(q*6)),angle=40);E(m,M@TR(0,0,r*.16),r*.46,c,h)
    if t>=3:
        for s in(-1,1):m.lathe([(r*1.02,-.004),(r*1.10,-.003),(r*1.10,.003),(r*1.02,.004)],18,hexc(b),M=TR(0,r+.001,s*L*.34)@RX(math.pi/2),angle=40,caps=False)
    if t==4:
        for s in(-1,1):ball(m,r*.52,lambda co,n,tt:lerp(C(b),C(h),.5+.5*n.y),M=TR(0,r+.001,s*(L*.5+r*2.0)),seg=8,rows=5)
    return m.finish(reach=.03)
for _s in SC:
    for _t in range(5):globals()[f'tome_{_s}_{_t}']=(lambda s,t:(lambda:tome(s,t)))(_s,_t);globals()[f'scroll_{_s}_{_t}']=(lambda s,t:(lambda:scrol(s,t)))(_s,_t)
def tome_blast_9():
    m=Model('tome_blast_9');book(m,(.180,.060,.240),0x14142a,0x3a3a6a,corners=0xb8c8ff,clasp=0xb8c8ff,bands=5,ribbon=0x8af0ff,emb=lambda M:([rg(m,M,.014+.012*i,.0020,0x8af0ff) for i in range(4)],P_(m,M,starpts(.014,8,.5),0xffffff,.0030)));return m.finish(reach=.03)
def scroll_blast_9():
    m=Model('scroll_blast_9');scrollroll(m,TR(0,.023,0),.022,.180,0xe0e4ff,rib=0x3a3a6a,rod=mt((0x5a6aa0,0xe8f0ff)));m.lathe([(.013,0),(.014,.002),(.012,.005),(0,.0045)],16,hexc(0x14142a),M=TR(0,.0452,0),angle=40);M=TR(0,.049,0)@RX(-math.pi/2);[rg(m,M,.0035+.003*i,.0010,0x8af0ff) for i in range(3)];return m.finish(reach=.03)
# ---------- the named books ----------
def nb(name,S,a,b,E,c,h,s=.030,**k):
    m=Model(name);book(m,S,a,b,emb=lambda M:E(m,M,s,c,h),**k);return m.finish(reach=.03)
def b_mabel():return nb('b_mabel',(.130,.026,.170),0x8a5a2c,0xd89a58,e_loaf,0xf4d08a,0x9a5a22,.036,worn=1,ribbon=0xf4e8cc)
def b_brinbeasts():return nb('b_brinbeasts',(.120,.022,.150),0x2f6aa8,0x7ab8f0,e_paw,0xffd860,0,.034,bands=0,worn=1)
def b_law():return nb('b_law',(.170,.050,.230),0x2a2c3a,0x6a6e86,e_star,0xf4f0e0,0xe0b040,.050,corners=0xe0b040,clasp=0xe0b040,ribbon=0xf4f0e0)
def b_wars():return nb('b_wars',(.150,.036,.200),0x6a1a1a,0xb8443a,e_swords,0xe8eef4,0xe0b040,.040,corners=0x8a8e9a)
def b_peoples():return nb('b_peoples',(.150,.034,.200),0x2a5236,0x6aa06a,e_horn,0xf0e0b8,0xd8b878,.040,ribbon=0xd8b878)
def b_luck():return nb('b_luck',(.120,.020,.160),0x3a5a2a,0x8ab05a,e_coin,0xe8b83a,0x7a4a12,.032,bands=0)
def b_lamp():return nb('b_lamp',(.140,.030,.186),0x7a5a1c,0xd8aa4a,e_lamp,0x4a3214,0xfff0a8,.036,corners=0xf4d880)
def b_hymn():return nb('b_hymn',(.130,.028,.180),0x6a6c7a,0xb8bccc,e_note,0x2a2c38,0x5a5e70,.036,ribbon=0x2a2c38)
def b_socks():
    m=Model('b_socks');boxm(m,(.116,.004,.160),TR(0,.002,0),0x8a5a34,.001);paper(m,.104,.146,TR(0,.0045,.003),0xf4ead0,9,curl=.003,seed=2,head=1);boxm(m,(.040,.010,.014),TR(0,.009,-.072),0x9aa2ae,.002);return m.finish(reach=.02)
def b_bestiary():return nb('b_bestiary',(.160,.046,.210),0x5a3218,0xa86a38,e_paw,0xe8c890,0,.044,corners=0xb8864a,clasp=0xb8864a,worn=1)
def b_brin():return nb('b_brin',(.100,.016,.140),0xb8862a,0xf4cf6a,e_star,0x3a5ab0,0xffffff,.026,bands=0,worn=1)
def b_keeperlog():return nb('b_keeperlog',(.140,.034,.190),0x1a3a52,0x4a7e9e,e_light,0xf4ead0,0xffd860,.040,strap=0x6a4a2a,wet=1)
def b_watch():return nb('b_watch',(.110,.018,.150),0x24489a,0x5a8ae0,e_shield,0xf4ead0,0xe0b040,.030,bands=2)
def b_dice():return nb('b_dice',(.110,.018,.150),0x7a1a22,0xc84a4a,e_dice,0xf8f0dc,0x2a1a1c,.028,bands=0,worn=1)
def b_tusk():return nb('b_tusk',(.140,.030,.180),0x4a3a22,0x94784a,e_tusk,0xf4e8c8,0,.040,strap=0x3a2a18,worn=1)
def b_plumb():return nb('b_plumb',(.150,.028,.200),0x3a4a6a,0x7a90b8,e_tower,0xf0e8d4,0x2a3a5a,.042,ribbon=0xd87a3a)
def b_alch():return nb('b_alch',(.120,.024,.160),0x2a5a3a,0x6aa86a,e_flask,0xe0f0d0,0xb84ac8,.034,worn=1,ribbon=0xb84ac8)
def b_cat():return nb('b_cat',(.110,.016,.150),0xa8442a,0xf08a5a,e_cat,0x1c1a22,0xffd83a,.034,bands=0)
def b_tithe():return nb('b_tithe',(.150,.038,.210),0x6a5a24,0xb8a254,e_wheat,0xffe08a,0x5a4414,.042,strap=0x5a3a20)
def b_tally():
    m=Model('b_tally');boxm(m,(.130,.010,.170),TR(0,.005,0),0x3a4250,.0016)
    for x in(-.068,.068):boxm(m,(.012,.014,.178),TR(x,.007,0),0x9a6a3c,.002)
    for z in(-.084,.084):boxm(m,(.140,.014,.012),TR(0,.007,z),0x9a6a3c,.002)
    e_tally(m,TR(0,.010,0)@RX(-math.pi/2),.050,0xf0f0ec,0xf0f0ec);return m.finish(reach=.03)
def b_pearler():
    m=Model('b_pearler');n=12;m.loft([[V3(.055*s*math.sin(q),.022+.050*s*0+(.012 if s<1 else .018)*math.cos(q)*1.0-.0,z*.090) for q,s in[(lerp(-1.4,1.4,j/n),1) for j in range(n+1)]+[(lerp(1.4,-1.4,j/n),.90) for j in range(n+1)]] for z in(-1,-.3,.3,1)],lambda co,nn,t:(lerp(C(0xe8dcc0),C(0xfaf4e4),.5+.5*noise(V3(co.x,co.y,co.z*3),50)) if t<=n else C(0x9a7a54)),angle=40)
    y=lambda x:.0405*0+.022+.018*math.cos(math.asin(max(-1,min(1,x/.055))))+.0008
    for g in range(3):
        for i in range(5):x=-.030+i*.012;z=-.055+g*.036;m.tube([V3(x,y(x),z-.010),V3(x+.001,y(x),z+.010)] if i<4 else [V3(-.034,y(-.034),z+.006),V3(-.012,y(-.012),z),V3(.012,y(.012),z-.006)],.0011,4,hexc(0x4a3018),ao=0)
    return m.finish(reach=.03)
def sheetdoc(name,w,h,col,E,c,h_,s,lines=4,wax=None,nail=False,**k):
    m=Model(name);paper(m,w,h,TR(0,.001,0),col,0,curl=.006,edge=1,**k);E(m,TR(0,.0042,-h*.20)@RX(-math.pi/2),s,c,h_);rnd=random.Random(5)
    for i in range(lines):z=h*(.08+.30*i/max(1,lines-1));boxm(m,(w*(.74 if i<lines-1 else .44),.0008,.0036),TR(-w*.0 if i<lines-1 else -w*.15,.0045+.004*(2*z/h)**2,z),0x5a3a2a,0,ao=0)
    if wax:disc(m,TR(w*.28,.0065,h*.36),.012,lambda co,n,t:C(wax)*(.85+.3*n.y),h=.0024)
    if nail:
        for x,z in((-1,-1),(1,-1)):m.lathe([(0,.004),(.0055,.004),(.0050,.0062),(0,.0072)],9,mt(IR),M=TR(x*w*.42,.004,z*h*.44),angle=30)
    return m.finish(reach=.02)
def b_gilt():return sheetdoc('b_gilt',.140,.190,0xf0deb0,e_crown,0xe0a020,0x9a1a1a,.044,nail=True)
def b_rewind():return sheetdoc('b_rewind',.110,.190,0xd8c08a,lambda m,M,s,c,h:([P_(m,M@RZ(TAU*i/4),[(p[0],p[1]+s*.52) for p in heartpts(s*.62,16)],c) for i in range(4)],ln_(m,M,[(0,0),(.2*s,-1.0*s)],.05*s,c)),0x3f7a34,0,.030,6,0x3f7a34)
def b_ambrose():
    m=Model('b_ambrose');mapsheet(m,.120,.170,[[(-.03,-.05),(.03,-.055),(.04,.0),(.0,.03),(-.04,.01)]],[],[('t',-.02,-.03),('t',.012,-.036),('h',.02,-.005)],(.015,.045),col=0xf0e2c0);return m.finish(reach=.02)
def b_chart():
    m=Model('b_chart');mapsheet(m,.180,.140,[],[[(-.05,-.03),(.02,-.045),(.06,-.01),(.05,.035),(-.01,.045),(-.06,.02)]],[('h',-.065,-.045),('t',.072,.02),('t',.066,.036)],(.015,.0),col=0xe8d8b0);return m.finish(reach=.02)
def b_kilnmap():
    m=Model('b_kilnmap');mapsheet(m,.190,.140,[[(-.07,-.04),(.0,-.05),(.07,-.03),(.06,.04),(-.02,.05),(-.07,.02)]],[],[('m',-.04,-.02),('m',-.018,-.026),('m',.012,-.018),('m',.040,.002),('m',.020,.022),('h',-.03,.024)],None,col=0xe0a878,frame=0x7a2a1a)
    for ob,p,z,a in m.parts[4:5]:pass
    return m.finish(reach=.02)
def b_tmap_vale():
    m=Model('b_tmap_vale');mapsheet(m,.190,.150,[[(-.075,-.05),(.02,-.058),(.07,-.02),(.055,.045),(-.03,.05),(-.08,.01)]],[[(.012,-.028),(.036,-.034),(.046,-.016),(.024,-.008)]],[('t',-.05,-.03),('t',-.036,-.038),('t',-.030,-.022),('m',-.06,.020),('h',.0,.020)],(.048,.026),col=0xd8b078);return m.finish(reach=.02)
def b_tmap_north():
    m=Model('b_tmap_north');mapsheet(m,.190,.150,[[(-.080,.0),(-.03,-.012),(.02,.008),(.08,-.006),(.082,.055),(-.082,.055)]],[[(-.082,-.058),(.082,-.058),(.082,-.018),(.02,-.006),(-.03,-.026),(-.082,-.012)]],[('h',-.02,.018),('h',.03,.024)],(.050,-.034),col=0xf4f0e4,frame=0x2a5a7a);return m.finish(reach=.02)
def b_tmap_west():
    m=Model('b_tmap_west');mapsheet(m,.150,.190,[],[],[('m',-.036,-.05),('m',-.012,-.058),('m',.018,-.050),('m',.034,-.006),('h',-.030,.012)],(.020,.050),col=0xf4ead0,frame=0x9a4a2a)
    for i in range(7):boxm(m,(.120,.0005,.0010),TR(0,.0032+.004*(i/3-1)**2,-.066+i*.022),0xc8a8a0,0,ao=0)
    return m.finish(reach=.02)
def b_tmap_south():
    m=Model('b_tmap_south');mapsheet(m,.210,.120,[[(-.09,-.045),(.0,-.05),(.09,-.045),(.09,.045),(-.09,.045)]],[],[('t',-.06,-.024),('t',-.044,-.030),('t',-.052,.026),('t',.02,-.030),('t',.034,.028),('m',.066,-.020)],(.062,.022),col=0xc89a68,frame=0x4a2a18)
    m.tube([V3(x,.0075+.006*(x/.1)**2,.016*math.sin(x*52)) for x in[lerp(-.088,.088,i/30) for i in range(31)]],.0034,6,hexc(0x3a9ad8),ao=0,angle=180);return m.finish(reach=.02)
def b_tmap_east():
    m=Model('b_tmap_east');n=20;m.box((.180,.0045,.140),lambda co,nn,t:lerp(C(0xa8522a),C(0xf0a070),.45+.5*nn.y+.25*noise(co,22)),.0012,M=TR(0,.004,0));ln=lambda P,c=0x5a2412,r=.0011:m.tube([V3(x,.0066,z) for x,z in P],r,4,hexc(c),ao=0,angle=180)
    ln([(-.082,-.062),(.082,-.062),(.082,.062),(-.082,.062),(-.082,-.062)])
    for x,z in((-.05,-.025),(-.025,-.034),(.012,-.030),(.050,-.012),(-.055,.020)):ln([(x-.012,z+.009),(x,z-.012),(x+.012,z+.009)],r=.0014)
    ln([(-.03,.045),(-.01,.025),(.01,.030),(.026,.014)]);ln([(.030,.018),(.050,.038)],0xffe0b0,.0020);ln([(.050,.018),(.030,.038)],0xffe0b0,.0020)
    for x in(-.080,.080):
        for z in(-.060,.060):stud(m,TR(x,.006,z),.0035,None,hexc(0x4a2414))
    return m.finish(reach=.02)
# skill books
def sb(name,a,b,E,c,h,s=.036):return nb(name,(.136,.032,.184),a,b,E,c,h,s,corners=0xd8a848,ribbon=c,bands=4)
def sb_blade():return sb('sb_blade',0x3a4256,0x7a86a4,e_sword,0xf0f4fa,0xe0b040)
def sb_archery():return sb('sb_archery',0x2f5a34,0x72a86a,e_bow,0xe8c890,0xfff4e0)
def sb_smith():return sb('sb_smith',0x4a2a22,0x9a5a44,e_hammer,0xc8d0dc,0xd89a5a)
def sb_alchemy():return sb('sb_alchemy',0x4a2a6a,0x8a62b8,e_flask,0xe8f4f0,0x6ad84a)
def sb_sneak():return sb('sb_sneak',0x1f2230,0x545a74,e_boot,0xa8703c,0xe0c890)
def sb_lock():return sb('sb_lock',0x5a4a1c,0xa88c40,e_key,0xf4e8c8,0xffffff)
def sb_elem():return sb('sb_elem',0x8a2410,0xe0602c,e_flame,0xffc03a,0xfff4b0)
def sb_lamp():return sb('sb_lamp',0xa87a24,0xf0c860,e_lamp,0x5a3a14,0xfff8d0)
def sb_necro():return sb('sb_necro',0x16141e,0x44405a,e_skull,0xe0d8c0,0x16141e)
def sb_speech():return sb('sb_speech',0x9a4a3a,0xe89070,e_bubble,0xfff4e4,0x7a3a2a)
def sb_rune():return sb('sb_rune',0x2a3a6a,0x6a80c0,e_conj,0xa8f0ff,0xffe07a)
def sb_druid():return sb('sb_druid',0x3a4a1c,0x8aa04a,e_leaf,0xd8f08a,0x3a5a1c)
# ---------- letters ----------
def lett(name,a,b,wax,E=None,**k):m=Model(name);letter(m,a,b,wax,(lambda M:E(m,M,.0085,0xfff0d8,0xfff0d8)) if E else None,**k);return m.finish(reach=.02)
def m_fennick():return lett('m_fennick',0xc8b890,0xf8ecd0,0xc8603a,open_=True)
def m_harrow():return lett('m_harrow',0xa8a8b4,0xe4e4f0,0x2a2c3a,open_=True)
def m_brand():return lett('m_brand',0xb8a878,0xf0e2b4,0x24489a,open_=True)
def m_gilly():return lett('m_gilly',0xc0a070,0xf0d8a4,0x6a9a3a,open_=True)
def m_rose():return lett('m_rose',0xe0b8b8,0xffe4e4,0xd84a7a,open_=True)
def m_ilse():return lett('m_ilse',0xc8c0a8,0xf4eedc,0x24489a,open_=True)
def m_thorne():return lett('m_thorne',0xd8c080,0xfff0c0,0xd8a020,open_=True)
def m_maren():return lett('m_maren',0xd8d4c0,0xfffcec,0xe89a1a,open_=True)
def x_roseletter():return lett('x_roseletter',0xe0b0b0,0xffe0e0,0xd84a7a,None,cord_=0xd84a7a)
def l_hetta():return lett('l_hetta',0xa89880,0xe0d0b0,0x3a3440,e_hammer)
def l_pell():return lett('l_pell',0xc8c0a0,0xf8f0d8,0xb82a2a,e_crown,cord_=0xb82a2a)
def l_granny():return lett('l_granny',0xa8b088,0xe4ecc8,0x3f7a34,e_leaf)
def l_corwin():return lett('l_corwin',0xb0a8c8,0xe8e0f8,0x4a2a8a,e_star,cord_=0x4a2a8a)
def l_ilse():return lett('l_ilse',0xb8b8c0,0xf0f0f4,0x24489a,e_shield)
def g_tales():return nb('g_tales',(.150,.040,.200),0x2a3a7a,0x5a7ad0,e_tower,0xffe08a,0x9a3a2a,.044,corners=0xe0b040,ribbon=0xd84a3a,bands=4)
