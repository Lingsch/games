# Streets of the five lands, things to pick up, and furniture that opens (Build 16.38). From js/dress.js, js/chests.js and places.js.
from p_dun import *
from p_furn import barrel as _barrel
def s_tub():
    m=M_('s_tub');n=12;m.lathe([(0,0),(.33,0),(.35,.04),(.415,.37),(.430,.41),(.375,.41),(.365,.35),(0,.35)],n*2,lambda co,nn,t:C([OAK,hx(OAK,.86)][int((math.atan2(co.x,co.z)/TAU%1)*n)%2])*lerp(.66,1.14,sstep(-.6,.9,nn.y+.4*nn.z)) if co.y>.36 or math.hypot(co.x,co.z)>.345 or co.y<.3 else C(0x4a3020),deform=lambda v,a:V3(v.x*(1-.02*(round(a/TAU*n*2)%2)),v.y,v.z*(1-.02*(round(a/TAU*n*2)%2))),angle=32)
    for y,r in((.09,.365),(.31,.408)):ro(m,[(r-.01,y-.022),(r+.012,y-.020),(r+.014,y+.020),(r,y+.022)],(0,0,0),IR,20,irn(),caps=False)
    rn=random.Random(3)
    for i in range(16):a=i*2.4;r=.30*math.sqrt(i/16);leafy2(m,TR(r*math.sin(a),.36,r*math.cos(a))@RY(a)@RX(-.8),.17,.040,0x2f7030,0x7ab84a,n=4)
    for i in range(9):
        a=i*2.4+.3;r=.27*math.sqrt((i+.4)/9);h=.50+.09*(1-r*2)+rn.uniform(0,.05);c=(0xe8504a,0xffd040,0xff8ab0,0xf6f0ff)[i%4];x,z=r*math.sin(a),r*math.cos(a);tb(m,[(x*.7,.36,z*.7),(x,h,z)],.007,0x4a8a34,4,1,flat3(0x4a8a34))
        for k in range(5):q=TAU*k/5;lf(m,(x,h,z),(math.sin(q),.35,math.cos(q)),(0,1,0),.075,.032,hx(c,.80),c)
        ball(m,.020,flat3(0xffc83a if c!=0xffd040 else 0xa86a20),M=TR(x,h+.012,z),seg=7,rows=4)
    return m
def s_lampnorth():
    m=M_('s_lampnorth');F=irn(0x2c313a,1.3);ro(m,[(0,0),(.24,0),(.25,.05),(.17,.12),(.15,.30),(.11,.36),(.085,.42),(.070,1.5),(.095,1.54),(.095,1.60),(.062,1.64),(.055,3.10),(.085,3.14),(.085,3.20),(.03,3.32),(0,3.36)],(0,0,0),IR,10,F);m.tube(spline([V3(.02,2.72,0),V3(.22,3.00,0),V3(.40,3.18,0),V3(.52,3.12,0),V3(.50,3.02,0)],5),.018,6,F,angle=60);m.tube([V3(.24+.075*math.sin(a),3.10-.17+.075*math.cos(a),0) for a in [TAU*i/12 for i in range(11)]],.011,5,F,angle=60)
    c=.5;ro(m,[(0,0),(.05,0),(.115,.04),(.125,.07),(0,.07)],(c,2.62,0),IR,8,F);lit(m,ro(m,[(0,0),(.095,0),(.125,.13),(.105,.26),(0,.26)],(c,2.69,0),0xfff0b0,8,lambda co,n,t:lerp(C(0xffc85a),C(0xfff6cc),sstep(.15,-.1,abs(co.y-2.82))),angle=25),254)
    for i in range(4):a=TAU*i/4+.4;m.tube([V3(c+q*math.sin(a),y,q*math.cos(a)) for q,y in((.10,2.69),(.135,2.82),(.112,2.95))],.009,5,F,angle=60)
    ro(m,[(.15,0),(.165,.018),(.09,.09),(.035,.11),(.04,.13),(0,.16)],(c,2.945,0),0x3f8f78,8,irn(0x3f8f78,1.2),angle=28);return m
def coil(m,p,r,n,th=.034,c=0xc8a868):m.tube([V3(p[0]+(r-.012*(i/12))*math.sin(TAU*i/12),p[1]+th+th*1.55*i/12,p[2]+(r-.012*(i/12))*math.cos(TAU*i/12)) for i in range(12*n+1)],th,6,lambda co,nn,t:C(c)*lerp(.62,1.14,sstep(-.7,.9,nn.y))*(1.0 if t//1000%2 else .88),ringtag=True,angle=60)
def s_bollard():
    m=M_('s_bollard');ro(m,[(0,0),(.30,0),(.31,.05),(.23,.10),(.205,.18),(.185,.52),(.20,.56),(.30,.62),(.315,.70),(.28,.78),(.15,.83),(0,.84)],(0,0,0),IR,14,irn(0x3e4550,1.4));coil(m,(.72,0,.18),.36,3);tb(m,[(.42,.20,.02),(.28,.38,.03),(.215,.44,.04)],.032,0xc8a868,6,4);m.tube([V3(.222*math.sin(a),.42+.02*math.sin(a*2),.222*math.cos(a)) for a in [TAU*i/14 for i in range(15)]],.032,6,wd(0xc8a868),angle=60);return m
def s_netrack():
    m=M_('s_netrack')
    for s in(-1,1):tb(m,[(s*1.2,0,0),(s*1.19,1.1,0),(s*1.2,2.24,0)],.065,DK,8,2);bx(m,(.10,.10,.70),(s*1.2,.05,0),DK,bev=.016);tb(m,[(s*1.2,.60,0),(s*1.2,.08,.30)],.032,DK,6,1)
    tb(m,[(-1.36,2.12,0),(1.36,2.12,0)],.048,OAK,8,1);Y=lambda x,r:2.10-1.55*r-.10*math.sin(math.pi*(x+1.1)/2.2)*r;Z=lambda x,r:.05+.06*math.sin(r*5+x*3)
    for k in range(9):x=-1.08+.27*k;m.tube([V3(x,Y(x,r),Z(x,r)) for r in [i/6 for i in range(7)]],.010,4,wd(0x8a9a86),angle=60,ao=.3)
    for k in range(7):r=k/6;m.tube([V3(x,Y(x,r),Z(x,r)) for x in [-1.08+2.16*i/8 for i in range(9)]],.010,4,wd(0x8a9a86),angle=60,ao=.3)
    for i in range(5):x=-.9+.45*i;ball(m,.075,lambda co,n,t,c=(0xc8443a,0xf0eee0)[i%2]:C(c)*lerp(.62,1.12,sstep(-.6,.9,n.y+n.z*.3)),M=TR(x,Y(x,1)-.06,Z(x,1)+.02),seg=9,rows=6)
    return m
def s_hitch():
    m=M_('s_hitch')
    for s in(-1,1):tb(m,[(s*1.1,-.02,0),(s*1.1,.6,0),(s*1.1,1.18,0)],lambda u:.095-.012*u,DK,9,2);ro(m,[(.09,0),(.10,.02),(.07,.07),(0,.09)],(s*1.1,1.17,0),DK,9);m.tube([V3(s*1.1+.105*math.sin(a),.98+.05*math.cos(a)*0,.105*math.cos(a)) for a in [TAU*i/10 for i in range(11)]],.017,5,wd(0xc8a868),angle=60)
    tb(m,[(-1.28,.98,.0),(0,1.0,.0),(1.28,.985,.0)],.062,OAK,8,3)
    for x in(-.5,.45):m.tube([V3(x+.055*math.sin(a),.93+.055*math.cos(a)-.02,.075) for a in [TAU*i/10 for i in range(11)]],.011,5,irn(),angle=60)
    m.tube([V3(x,y,z) for x,y,z in((.45,.93,.09),(.50,.70,.12),(.47,.45,.10),(.52,.25,.14))],.014,5,wd(0xc8a868),angle=60);return m
def s_trough():
    m=M_('s_trough')
    for s in(-1,1):
        bx(m,(1.80,.40,.055),(0,.36,s*.27),vr(OAK),RX(s*.12),bev=.012);bx(m,(.060,.40,.50),(s*.86,.36,0),DK,bev=.012);bx(m,(.12,.18,.62),(s*.64,.09,0),DK,bev=.016)
        for x in(-.55,.55):bx(m,(.06,.42,.02),(x,.36,s*.305),IR,RX(s*.12),paint=irn(),bev=.004)
    bx(m,(1.74,.05,.46),(0,.20,0),DK,bev=0);lit;m.box((1.70,.02,.47),lambda co,n,t:lerp(C(0x7ac8e0),C(0x2f7a9a),sstep(.0,.8,abs(co.x)+abs(co.z)*1.2)),bevel=0,M=TR(0,.485,0));return m
def s_wheel():
    m=M_('s_wheel');W=TR(0,.62,0)@RZ(.0)@RX(math.pi/2-.22);m.lathe([(.50,-.045),(.60,-.045),(.60,.045),(.50,.045),(.50,-.045)],24,wd(DK),M=W,angle=30,caps=False);m.lathe([(.598,-.050),(.620,-.050),(.620,.050),(.598,.050)],24,irn(),M=W,angle=30,caps=False);ro(m,[(0,-.11),(.085,-.11),(.10,-.04),(.10,.04),(.085,.11),(0,.11)],(0,0,0),OAK,12,None,W);ro(m,[(0,.11),(.045,.11),(.040,.13),(0,.135)],(0,0,0),IR,9,irn(),W)
    for i in range(10):a=TAU*i/10;tb(m,[W@V3(.08*math.sin(a),0,.08*math.cos(a)),W@V3(.51*math.sin(a),0,.51*math.cos(a))],.024,LTW,6,1)
    for x,z,s,i in((-.34,.10,.12,1),(.36,-.05,.14,2)):rocky(m,(x,-.02,z),(s,s*.7,s*.9),0xb08a60,i,7,4)
    return m
def s_cactus():
    m=M_('s_cactus');ro(m,[(0,0),(.22,0),(.235,.03),(.29,.30),(.33,.33),(.335,.40),(.28,.40),(.27,.35),(0,.35)],(0,0,0),0xb8623a,14,lambda co,n,t:(C(0x5a4030) if co.y>.33 and math.hypot(co.x,co.z)<.275 else C(0xe8c890) if .14<co.y<.20 else C(0xb8623a))*lerp(.64,1.14,sstep(-.7,.9,n.y+n.z*.35)))
    def ct(P,r):
        Q=spline([V3(*p) for p in P],5);n=9;up=None;R=[]
        for i,p in enumerate(Q):
            t=(Q[min(i+1,len(Q)-1)]-Q[max(0,i-1)]).normalized();up=up or t.orthogonal().normalized();up=(up-t*up.dot(t)).normalized();sd=t.cross(up);u=i/(len(Q)-1);q=r*(1 if u<.86 else math.sqrt(max(0,1-((u-.86)/.145)**2)));R.append([p+(up*math.cos(TAU*j/(n*2))+sd*math.sin(TAU*j/(n*2)))*q*(1 if j%2 else .82) for j in range(n*2)])
        m.loft(R,lambda co,nn,t:lerp(C(0x2a6a3a),C(0x7ac078),sstep(-.6,.9,nn.y*.6+nn.z*.4))*(1.12 if t%2 else .92),angle=60)
    ct([(0,.32,0),(.01,.8,0),(0,1.36,0)],.140);ct([(.08,.72,0),(.27,.76,.02),(.31,.92,.02),(.30,1.16,.02)],.082);ct([(-.08,.90,0),(-.24,.93,0),(-.27,1.05,0),(-.26,1.22,0)],.070)
    for k in range(6):q=TAU*k/6;lf(m,(0,1.36,0),(math.sin(q),.5,math.cos(q)),(0,1,0),.12,.045,0xe84a7a,0xff9ac0)
    return m
def s_pennants():
    m=M_('s_pennants');L=lambda x:2.92-.34*math.cos(x/1.8*math.pi/2)*1.0+.0
    for s in(-1,1):tb(m,[(s*1.8,0,0),(s*1.82,1.5,0),(s*1.8,3.04,0)],.052,DK,8,2);ball(m,.075,brs(),M=TR(s*1.8,3.09,0),seg=9,rows=6);ro(m,[(.056,0),(.066,.02),(.066,.10),(.056,.12)],(s*1.81,1.6,0),0xc8443a,8,flat3(0xc8443a),caps=False)
    m.tube([V3(x,L(x),0) for x in [-1.8+3.6*i/16 for i in range(17)]],.013,5,wd(0xd8c890),angle=60)
    for i in range(9):
        x=-1.52+.38*i;y=L(x);c=(0xe8b830,0xc8443a,0x2aa878,0x5a6ac8)[i%4];w=.03*math.sin(i*2.1);m.loft([[V3(x-.13*k,y-.40*(1-k)-.0,w*(1-k)*2+.006),V3(x+.13*k,y-.40*(1-k),-w*(1-k)*2+.006),V3(x+.13*k,y-.40*(1-k),-w*(1-k)*2-.006),V3(x-.13*k,y-.40*(1-k),w*(1-k)*2-.006)] for k in(.02,.5,1)],lambda co,n,t,c=c:C(c)*lerp(.72,1.12,sstep(2.4,2.9,co.y)),angle=40)
        plate(m,[(x-.030,y-.14),(x,y-.20),(x+.030,y-.14),(x,y-.08)],-.012,.012,flat3(0xf6ecd0),bevel=0,ao=0)
    return m
def s_jaguar():
    m=M_('s_jaguar');z=stn(0x9aa48c);bx(m,(.98,.22,1.28),(0,.11,0),0x8a947e,paint=stn(0x8a947e),bev=.030);bx(m,(.82,.50,1.12),(0,.46,0),0x9aa48c,paint=z,bev=.045)
    for s in(-1,1):
        plate(m,[(-.40,.30),(.40,.30),(.40,.62),(-.40,.62)],.405,.425,stn(0x8a947e),M=RY(s*math.pi/2),bevel=.006)
        for i in range(3):m.tube([V3(s*.428,.46+.095*math.cos(a)*(1),-.27+.27*i+.095*math.sin(a)) for a in [TAU*k/10 for k in range(9)]],.016,5,stn(0xb4bca4),angle=60)
        m.lathe([(0,0),(.10,.02),(.085,.10),(0,.15)],8,z,M=TR(s*.24,1.30,.34)@RX(-.15),angle=40);bx(m,(.20,.16,.30),(s*.26,.30,.66),0xa8b298,paint=stn(0xa8b298),bev=.040);lit(m,ball(m,.062,lambda co,n,t:lerp(C(0xe89a20),C(0xfff0a0),sstep(.3,1,n.z+n.y*.3)),M=TR(s*.17,1.07,.735),seg=9,rows=6) or m.parts[-1][0])
        for k in range(3):bx(m,(.10,.016,.016),(s*(.235+.02*k),.90-.030*k,.80),0x4a5044,RZ(s*.2),paint=flat3(0x4a5044),bev=0)
    bx(m,(.80,.56,.56),(0,1.02,.42),0xa4ae96,paint=stn(0xa4ae96),bev=.080,segs=2);bx(m,(.46,.26,.20),(0,.90,.74),0xb0baa2,paint=stn(0xb0baa2),bev=.050,segs=2);plate(m,[(-.055,.975),(.055,.975),(0,.915)],.84,.862,flat3(0x3a3a34),bevel=.004);bx(m,(.30,.055,.05),(0,.825,.835),0x2a2a26,paint=flat3(0x2a2a26),bev=0)
    for x in(-.10,-.035,.035,.10):bx(m,(.030,.040,.02),(x,.835,.862),0xe8e4cc,paint=flat3(0xe8e4cc),bev=.004)
    return m
def s_drum():
    m=M_('s_drum');m.lathe([(0,0),(.32,0),(.33,.03),(.40,.24),(.42,.45),(.41,.68),(0,.68)],18,lambda co,n,t:C(0xa8683a)*lerp(.62,1.14,sstep(-.7,.9,n.y+n.z*.35+.2))*(1+.06*math.sin(math.atan2(co.x,co.z)*18)),angle=50);ro(m,[(.405,.62),(.44,.64),(.44,.72),(.41,.745),(0,.755)],(0,0,0),CRM,18,lambda co,n,t:C(0xc8443a) if n.y<.5 else lerp(C(0xf8ecd0),C(0xd8b888),sstep(.10,.38,math.hypot(co.x,co.z))),angle=35);ro(m,[(.33,.02),(.36,.03),(.365,.09),(.345,.10)],(0,0,0),0xc8443a,18,flat3(0xc8443a),caps=False)
    n=9
    for i in range(n):a=TAU*i/n;b=a+TAU/n/2;tb(m,[(.435*math.sin(a),.64,.435*math.cos(a)),(.375*math.sin(b),.10,.375*math.cos(b))],.011,CRM,4,1);tb(m,[(.435*math.sin(a+TAU/n),.64,.435*math.cos(a+TAU/n)),(.375*math.sin(b),.10,.375*math.cos(b))],.011,CRM,4,1)
    tb(m,[(-.20,.775,-.06),(.16,.785,.22)],.016,OAK,6,1);ball(m,.036,flat3(0xe8dcc0),M=TR(.17,.79,.23),seg=8,rows=5);return m
def s_lampeast():
    m=M_('s_lampeast');B=irn(0x34343e,1.2)
    m.loft([[V3(w*math.sin(TAU*(i+.5)/6),y,w*math.cos(TAU*(i+.5)/6)) for i in range(6)] for y,w in((0,.30),(.10,.30),(.16,.20),(1.20,.125),(1.30,.20),(1.38,.21))],B,angle=22,bevel=.008,segs=1)
    for i in range(3):a=TAU*i/3+.5;tb(m,[(.17*math.sin(a),1.34,.17*math.cos(a)),(.27*math.sin(a),1.62,.27*math.cos(a)),(.15*math.sin(a),2.02,.15*math.cos(a))],.022,IR,6,3,B)
    for x,z,h,r,t in((0,0,.95,.20,0),(.12,.06,.55,.11,-.25),(-.11,.05,.60,.12,.22),(.02,-.13,.50,.10,.05)):lit(m,ro(m,[(0,0),(r*.7,.0),(r,h*.35),(r*.72,h*.72),(0,h)],(x,1.38,z),0xff8a30,6,lambda co,n,q:lerp(C(0xf0561a),C(0xffe08a),sstep(-.5,.9,n.y*.5-n.x*.4+n.z*.4)),RZ(t),angle=12))
    return m
def s_orecart():
    m=M_('s_orecart');m.loft([[V3(x*w,y,z*d) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,d in((.30,.56,.36),(.38,.62,.42),(.92,.74,.50))],wd(0x5a4a3c),angle=25,bevel=.016,segs=1)
    for y,w,d in((.40,.64,.44),(.88,.75,.51)):m.loft([[V3(x*w,yy,z*d) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for yy in(y-.035,y+.035)],irn(0x3e424e),angle=25,bevel=.008,segs=1)
    for s in(-1,1):
        for x in(-.46,.46):ro(m,[(0,-.05),(.19,-.05),(.215,-.02),(.215,.03),(.19,.05),(.06,.05),(.05,.08),(0,.085)],(x,.215,s*.46),IR,14,irn(0x32363f),RX(s*math.pi/2))
    for i in range(11):
        a=i*2.4;r=.60*math.sqrt(i/11);hot=i%4==1;rocky(m,(r*math.sin(a)*.92,.86+.16*(1-r*1.5),r*math.cos(a)*.52),(.17,.13,.15),0x3a3a44,i,7,4,paint=(lambda co,n,t:lerp(C(0xf0561a),C(0xffd870),sstep(-.2,.9,n.y))) if hot else stn(0x44444e));hot and lit(m,m.parts[-1][0])
    return m
def g_jar():
    m=M_('g_jar');m.lathe(edged([(0,0),(.20,0),(.22,.02),(.36,.20),(.43,.425),(.435,.585),(.36,.76),(.255,.87),(.245,.92),(.305,.985),(.295,1.0),(.235,.965),(0,.93)],(.41,.44,.60,.63)),20,lambda co,n,t:(C(0x2f9a92) if .44<co.y<.60 else C(0xf0dcb4) if .41<co.y<.44 or .60<co.y<.63 else C(0xc8703e))*lerp(.62,1.14,sstep(-.8,.9,n.y*.6+n.z*.45)),angle=50)
    for i in range(9):a=TAU*i/9;plate(m,[(-.055,.52),(0,.455),(.055,.52),(0,.585)],.434,.444,flat3(0xf0dcb4),M=RY(a),bevel=0,ao=0)
    for s in(-1,1):m.tube([V3(s*(.25+.13*math.sin(q)),.79+.075*math.cos(q),0) for q in [math.pi*i/8 for i in range(9)]],.024,6,wd(0xc8703e),angle=60)
    return m
def g_bowl():
    m=M_('g_bowl');ro(m,[(0,0),(.15,0),(.16,.03),(.12,.05),(.24,.11),(.325,.21),(.325,.235),(.29,.225),(.20,.13),(0,.10)],(0,0,0),0x9aa48c,18,stn(0x9aa48c));P=((0,0,.105,0xe8b830),(.13,.06,.085,0xc8443a),(-.12,.07,.085,0x8a3a6a),(.02,-.13,.085,0xe88a30),(-.09,-.09,.070,0x6aa83a))
    for x,z,r,c in P:ball(m,r,lambda co,n,t,c=c:C(c)*lerp(.62,1.15,sstep(-.6,.9,n.y+n.z*.3)),M=TR(x,.165+r*.75,z),seg=11,rows=7);tb(m,[(x,.165+r*1.7,z),(x+.012,.165+r*1.7+.030,z)],.006,0x5a3a20,4,1)
    for k in range(4):q=TAU*k/4+.5;lf(m,(.05*math.sin(q),.30,.05*math.cos(q)),(math.sin(q),.25,math.cos(q)),(0,1,0),.15,.045,0x2f7030,0x8ac850)
    return m
def g_orebox():
    m=M_('g_orebox');s=.66
    for a in range(4):
        R=RY(a*math.pi/2)
        for i in range(2):m.box((s-.02,.225,.040),wd(vr(0x4a4038,.12)),bevel=.008,segs=1,M=R@TR(0,.125+.24*i,s/2-.025))
        m.box((.060,.50,.060),irn(0x3a3e4a),bevel=.008,segs=1,M=R@TR(s/2-.022,.25,s/2-.022));ro(m,[(.016,-.002),(.013,.007),(0,.010)],(0,0,0),IR,6,irn(IRL),R@TR(s/2-.022,.42,s/2+.008)@RX(math.pi/2))
    bx(m,(s-.06,.03,s-.06),(0,.34,0),0x2a2420,bev=0)
    for i in range(9):a=i*2.4;r=.23*math.sqrt(i/9);hot=i%3==1;rocky(m,(r*math.sin(a),.40+.08*(1-r*3),r*math.cos(a)),(.115,.095,.105),0,i,7,4,paint=(lambda co,n,t:lerp(C(0xf0561a),C(0xffd870),sstep(-.2,.9,n.y))) if hot else stn(0x8a6a4a if i%2 else 0x5a5058));hot and lit(m,m.parts[-1][0])
    return m
def g_bench():
    m=M_('g_bench')
    for i in range(3):bx(m,(1.60,.045,.132),(0,.468,-.135+.137*i),vr(OAK,.08),bev=.010)
    for i in range(2):bx(m,(1.60,.115,.034),(0,.70+.150*i,-.215-.020*i),vr(OAK,.08),RX(-.13),bev=.010)
    for s in(-1,1):bx(m,(.075,.45,.075),(s*.68,.225,.155),DK,bev=.012);m.loft([[V3(s*.68+x,y,z+dz) for x,dz in((-.036,-.036),(.036,-.036),(.036,.036),(-.036,.036))] for y,z in((0,-.17),(.46,-.185),(.96,-.262))],wd(DK),angle=30,bevel=.008,segs=1);bx(m,(.060,.060,.34),(s*.68,.40,-.01),DK,bev=.010);bx(m,(.070,.045,.40),(s*.73,.66,-.02),DK,bev=.012);tb(m,[(s*.73,.45,.15),(s*.73,.65,.15)],.022,DK,6,1)
    return m
def g_crate():
    m=M_('g_crate');s=.64
    for a in range(4):
        R=RY(a*math.pi/2)
        for i in range(3):m.box(((s-.06)/3-.006,s-.08,.026),wd(vr(LTW,.14)),bevel=0,M=R@TR(((s-.06)/3)*(i-1),s/2,s/2-.036))
        for y in(.050,s-.050):m.box((s,.095,.036),wd(vr(OAK)),bevel=.008,segs=1,M=R@TR(0,y,s/2-.018))
        for x in(-1,1):m.box((.075,s-.19,.034),wd(vr(OAK)),bevel=0,M=R@TR(x*(s/2-.0385),s/2,s/2-.018))
    for i in range(4):bx(m,((s-.05)/4-.004,.026,s-.07),(-(s-.05)/2+(s-.05)/4*(i+.5),s-.026,0),vr(LTW,.14),bev=0)
    for z in(-1,1):bx(m,(s-.07,.028,.075),(0,s-.006,z*.21),vr(OAK),bev=.006)
    return m
def g_barrel():
    m=_barrel();S=Matrix.Diagonal((.88,.872,.88,1))
    for ob,*_ in m.parts:ob.data.transform(S)
    return m
def g_jug():
    m=M_('g_jug');m.lathe(edged([(0,0),(.105,0),(.115,.015),(.168,.12),(.172,.21),(.135,.29),(.080,.350),(.078,.37),(.108,.425),(.098,.43),(.065,.38),(0,.37)],(.15,.20,.33)),16,lambda co,n,t:(C(0x3f6a9a) if .15<co.y<.20 or .33<co.y<.36 else C(0xb8c8d8))*lerp(.62,1.12,sstep(-.8,.9,n.y*.6+n.z*.45)),angle=55);m.tube([V3(.135+.095*math.sin(q)*1.0,.265+.105*math.cos(q),0) for q in [lerp(-.35,math.pi+.35,i/9) for i in range(10)]],.0185,7,wd(0xb0c0d0),angle=60);return m
def g_heavy():
    m=M_('g_heavy');s=1.25;I_=irn(0x4a4e5a,1.3)
    for a in range(4):
        R=RY(a*math.pi/2)
        for i in range(4):m.box((s-.10,.292,.05),wd(vr(OAK,.12)),bevel=.010,segs=1,M=R@TR(0,.16+.302*i,s/2-.03))
        for y in(.075,s-.075):m.box((s+.05,.15,.05),I_,bevel=.012,segs=1,M=R@TR(0,y,s/2+.005))
        for q in(-1,1):m.box((.15,s-.28,.048),I_,bevel=.012,segs=1,M=R@TR(q*(s/2-.055),s/2,s/2+.004))
        for x in(-.50,0,.50):
            for y in(.075,s-.075):ro(m,[(.026,-.002),(.022,.010),(0,.015)],(0,0,0),IR,7,irn(IRL),R@TR(x,y,s/2+.030)@RX(math.pi/2))
    for i in range(4):bx(m,(s/4-.012,.05,s-.10),(-s/2+s/8+s/4*i,s-.02,0),vr(OAK,.12),bev=.010)
    bx(m,(.50,.30,.012),(0,.68,s/2+.002),CRM,paint=flat3(0xe8dcc0),bev=.004)
    for k,w in enumerate((.36,.28,.32)):bx(m,(w,.022,.004),(0,.755-.075*k,s/2+.010),0x5a4030,paint=flat3(0x5a4030),bev=0)
    return m
def pot0():
    m=M_('pot0');m.lathe(edged([(0,0),(.145,0),(.155,.015),(.225,.10),(.268,.225),(.262,.32),(.205,.415),(.172,.45),(.175,.475),(.215,.515),(.205,.525),(.150,.485),(0,.47)],(.215,.235,.275,.295)),18,lambda co,n,t:(C(0xf0dcb4) if .235<co.y<.275 else C(0x7a3f28) if .215<co.y<.235 or .275<co.y<.295 else C(0xc0703e))*lerp(.60,1.14,sstep(-.8,.9,n.y*.6+n.z*.45)),angle=50);return m
def pot1():
    m=M_('pot1');m.lathe(edged([(0,0),(.12,0),(.13,.02),(.20,.12),(.262,.27),(.245,.37),(.165,.445),(.118,.475),(.115,.505),(.150,.545),(.142,.552),(.095,.52),(0,.50)],(.185,.20,.32,.335)),18,lambda co,n,t:(C(0x3a6a7a) if .20<co.y<.32 else C(0xe8d4a8) if .185<co.y<.20 or .32<co.y<.335 else C(0xa8603a))*lerp(.60,1.14,sstep(-.8,.9,n.y*.6+n.z*.45)),angle=50)
    for s in(-1,1):m.tube([V3(s*(.14+.10*math.sin(q)),.415+.070*math.cos(q),0) for q in [math.pi*i/8 for i in range(9)]],.017,6,wd(0xa8603a),angle=60)
    return m
# --- furniture that opens: the still part, and the moving parts with their hinge at the origin
def chestb():
    m=M_('chestb');A=0x955328
    for a,w,z in((0,.90,.262),(math.pi,.90,.262),(math.pi/2,.55,.437),(-math.pi/2,.55,.437)):
        for i in range(3):m.box((w-.02,.133,.028),wd(vr(A,.10)),bevel=.006,segs=1,M=RY(a)@TR(0,.082+.136*i,z-.012))
    bx(m,(.84,.03,.50),(0,.030,0),0x583022,bev=0);bx(m,(.82,.03,.47),(0,.282,0),0x5a2a34,bev=0)
    for x in(-.37,.37):
        for s in(-1,1):bx(m,(.066,.42,.012),(x,.22,s*.270),IR,paint=irn(),bev=.004);[nail(m,(x,y,s*.277),RY(0 if s>0 else math.pi)) for y in(.07,.36)]
    for s in(-1,1):m.tube([V3(s*(.452+.045*math.sin(math.pi*i/8)),.28-.05*math.sin(math.pi*i/8),.10*math.cos(math.pi*i/8)) for i in range(9)],.012,6,irn(),angle=60);bx(m,(.90,.036,.014),(0,.412,s*.270),IR,paint=irn(),bev=.004)
    bx(m,(.12,.09,.016),(0,.355,.274),BR,paint=brs(),bev=.005);bx(m,(.022,.045,.008),(0,.352,.285),0x1a1210,paint=flat3(0x1a1210),bev=0);return m
def chestl():
    m=M_('chestl');A=0xa86433;n=6;zc=.28;r=.275;sq=.70
    for i in range(n):
        a0,a1=math.pi*(i/n-.5),math.pi*((i+1)/n-.5);R=[]
        for x in(-.455,.455):R.append([V3(x,q*math.cos(a)*sq,zc+q*math.sin(a)) for q,a in((r,a0+.012),(r,(a0+a1)/2),(r,a1-.012),(r-.030,a1-.012),(r-.030,a0+.012))])
        m.loft(R,wd(vr(A,.10)),angle=40)
    for s in(-1,1):plate(m,[(-.245,.0),(.245,.0)]+[(.245*math.sin(a),.245*sq*math.cos(a)) for a in(1.2,.6,0,-.6,-1.2)],-.012,.012,wd(A),M=TR(s*.44,0,zc)@RY(math.pi/2),bevel=0)
    for x in(-.37,.37):m.loft([[V3(x+s*.034,q*sq*math.cos(a),zc+q*math.sin(a)) for s,q in((-1,.274),(-1,.288),(1,.288),(1,.274))] for a in [math.pi*(i/10-.5) for i in range(11)]],irn(),angle=45)
    for z in(-.272,.272):bx(m,(.93,.040,.014),(0,.020,zc+z),IR,paint=irn(),bev=.004)
    bx(m,(.115,.085,.018),(0,.030,zc+.286),BR,paint=brs(),bev=.006);return m
def cupb():
    m=M_('cupb');bx(m,(1.03,1.56,.026),(0,.87,-.225),0x482718,bev=0);bx(m,(1.18,.085,.58),(0,1.685,0),DK,bev=.020);bx(m,(1.10,.045,.52),(0,1.632,0),OAK,bev=.010);bx(m,(1.04,.055,.46),(0,.861,0),OAK,bev=.006);bx(m,(1.10,.085,.50),(0,.105,0),DK,bev=.012)
    for x in(-1,1):
        bx(m,(.050,1.55,.47),(x*.525,.88,0),OAK,bev=.010)
        for z in(-.18,.18):ro(m,[(0,0),(.045,0),(.052,.03),(.036,.07),(0,.07)],(x*.48,0,z),DK,8)
    return m
def cupd(s):
    m=M_('cupd');bx(m,(.497,1.47,.030),(s*.251,.875,0),hx(OAK,1.05),bev=.006)
    for yy,hh in((1.24,.56),(.56,.66)):bx(m,(.36,hh,.018),(s*.251,yy,.018),hx(LTW,.92),bev=.008);bx(m,(.25,hh-.13,.016),(s*.251,yy,.027),LTW,bev=.010);bx(m,(.15,.028,.010),(s*.085,yy+hh*.36,.020),IR,paint=irn(),bev=.003)
    ball(m,.026,brs(),M=TR(s*.445,.90,.048),seg=9,rows=6);bx(m,(.034,.085,.008),(s*.445,.90,.020),BR,paint=brs(),bev=.003);return m
def cupdl():return cupd(1)
def cupdr():return cupd(-1)
def drawb():
    m=M_('drawb');bx(m,(.92,.74,.026),(0,.44,-.222),0x482718,bev=0);bx(m,(1.01,.052,.55),(0,.838,0),DK,bev=.014);bx(m,(.97,.070,.50),(0,.075,0),DK,bev=.010)
    for x in(-1,1):
        bx(m,(.050,.74,.47),(x*.452,.44,0),OAK,bev=.008)
        for z in(-.18,.18):ro(m,[(0,0),(.034,0),(.044,.025),(.030,.05),(0,.05)],(x*.42,0,z),DK,8)
    for i in(1,2):bx(m,(.86,.022,.44),(0,.070+.26*i,0),DK,bev=0)
    return m
def draw1():
    m=M_('draw1');bx(m,(.845,.222,.030),(0,.112,.230),LTW,bev=.010);bx(m,(.74,.135,.014),(0,.112,.247),hx(LTW,1.06),bev=.007);bx(m,(.80,.024,.41),(0,.022,0),0x59321a,bev=0);bx(m,(.80,.120,.024),(0,.080,-.190),OAK,bev=0)
    for x in(-1,1):bx(m,(.024,.120,.40),(x*.392,.080,0),OAK,bev=0);bx(m,(.075,.042,.008),(x*.22,.118,.256),BR,paint=brs(),bev=.003);m.tube([V3(x*.22+.032*math.sin(a),.112-.026*math.cos(a)*(1 if math.cos(a)>0 else .4),.263+.010*(math.cos(a)>0)) for a in [TAU*k/10 for k in range(11)]],.0055,5,brs(),angle=60)
    return m
# --- fences of the other lands, all 5.6 m long
def f_north():
    m=M_('f_north');rn=random.Random(4)
    for r,(n,y,s) in enumerate(((9,0,.34),(8,.36,.30))):
        for i in range(n):x=-2.6+5.2*(i+.5*r)/(8.0);rocky(m,(x,y-.03,rn.uniform(-.05,.05)),(s*rn.uniform(.96,1.18),.235*rn.uniform(.9,1.1),.27),vr(0x8f96a0,.10),i+r*9,8,5,k=.14)
    for i in range(9):x=-2.5+.62*i;bx(m,(.20,.36,.46),(x,.78,0),vr(0x9aa2ac,.08),RZ(.22),paint=stn(vr(0x9aa2ac,.08)),bev=.030)
    m.lathe([(0,0),(.35,.02),(.25,.06),(0,.08)],10,lambda co,n,t:C(0x6a8a5a)*lerp(.7,1.15,sstep(0,1,n.y)),M=TR(-1.1,.66,.05),angle=60);return m
def f_west():
    m=M_('f_west')
    for x in(-2.6,0,2.6):tb(m,[(x,-.02,0),(x+.01,.6,0),(x,1.26,0)],lambda u:.105-.012*u,DK,9,2);ro(m,[(.09,0),(.10,.02),(.05,.08),(0,.09)],(x,1.25,0),DK,9)
    for y,s in((.48,1),(.94,-1)):tb(m,[(-2.78,y,s*.03),(-1.3,y+.03,s*.05),(0,y-.01,s*.02),(1.3,y+.02,s*.05),(2.78,y,s*.03)],.058,LTW,8,3)
    for x in(-2.6,0,2.6):
        for y in(.48,.94):m.tube([V3(x+.12*math.sin(a),y+.045*math.cos(a*2),.12*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.015,5,wd(0xc8a868),angle=60)
    return m
def f_south():
    m=M_('f_south')
    for x in(-2.6,0,2.6):
        bx(m,(.44,.16,.44),(x,.08,0),0x8a947e,paint=stn(0x8a947e),bev=.022);bx(m,(.34,.90,.34),(x,.60,0),0x9aa48c,paint=stn(0x9aa48c),bev=.026);bx(m,(.46,.13,.46),(x,1.12,0),0xb8402a,paint=wd(0xb8402a),bev=.020);ro(m,[(.17,0),(.13,.09),(0,.16)],(x,1.18,0),0x9aa48c,4,stn(0x9aa48c),RY(math.pi/4),angle=20)
        for s in(-1,1):plate(m,[(-.09,.62),(0,.50),(.09,.62),(0,.74)],.168,.184,flat3(0xe8b830),M=TR(x,0,0)@RY(0 if s>0 else math.pi),bevel=0)
    for x in(-1.3,1.3):
        L=lambda u:.92-.15*math.sin(math.pi*u);m.tube([V3(x-1.14+2.28*u,L(u),0) for u in [i/10 for i in range(11)]],.024,6,wd(0xc8b078),angle=60)
        for i in range(5):u=(i+.5)/5;c=(0xe8b830,0xc8443a,0x2aa878,0xf0e6cc,0x5a6ac8)[i];X=x-1.14+2.28*u;m.loft([[V3(X-w,L(u)-d,.010),V3(X+w,L(u)-d,.010),V3(X+w,L(u)-d,-.010),V3(X-w,L(u)-d,-.010)] for d,w in((0,.085),(.15,.080),(.28,.005))],lambda co,n,t,c=c:C(c)*lerp(.74,1.1,sstep(.5,.9,co.y)),angle=40)
    return m
def f_east():
    m=M_('f_east');B=irn(0x34343e,1.2)
    for x in(-2.6,0,2.6):
        m.loft([[V3(x+w*math.sin(TAU*(i+.5)/6),y,w*math.cos(TAU*(i+.5)/6)) for i in range(6)] for y,w in((0,.22),(.08,.22),(.13,.16),(.94,.115),(1.0,.17),(1.06,.17))],B,angle=22,bevel=.008,segs=1);lit(m,ro(m,[(0,0),(.075,0),(.10,.10),(0,.27)],(x,1.06,0),0xff7a1a,6,lambda co,n,t:lerp(C(0xf0561a),C(0xffe08a),sstep(-.5,.9,n.y*.5-n.x*.4+n.z*.4)),angle=12))
    for x in(-1.3,1.3):
        for row,(y0,sg) in enumerate(((.88,.24),(.55,.20))):
            n=11
            for i in range(n):u=(i+.5)/n;X=x-1.16+2.32*u;Y=y0-sg*math.sin(math.pi*u);sl=-sg*math.pi*math.cos(math.pi*u)/2.32;m.tube([TR(X,Y,0)@RZ(math.atan(sl))@RX(math.pi/2*(i%2))@V3(.140*math.cos(a),.062*math.sin(a),0) for a in [TAU*k/6 for k in range(7)]],.020,4,irn(0x565a66,1.7),angle=60)
    return m
# --- what can be broken, burnt or dug up (js/wreck.js)
def k_bale():
    m=M_('k_bale');M=TR(0,.80,0)@RZ(math.pi/2);A,B=C(0xc89a3c),C(0xf0d272);n=26
    def P(co,nn,t):
        a=math.atan2(co.y-.8,co.z);r=math.hypot(co.y-.8,co.z)
        if abs(nn.x)>.7:return lerp(A,B,.5+.5*math.sin(r*34-a*1.0))*lerp(.8,1.06,sstep(0,.8,r))
        return lerp(A,B,.5+.42*math.sin(a*13+3*math.sin(co.x*7)))*lerp(.62,1.12,sstep(-.8,.9,nn.y))
    m.lathe([(0,-.66),(.28,-.665),(.54,-.66),(.74,-.65),(.80,-.60),(.815,-.2),(.81,.2),(.80,.60),(.74,.65),(.54,.66),(.28,.665),(0,.66)],n,P,M=M,deform=lambda v,a:V3(v.x*(1+.014*math.sin(a*9)),v.y,v.z*(1+.014*math.sin(a*9))),angle=42)
    for x in(-.34,.34):m.tube([V3(x,.80+.825*math.cos(a),.825*math.sin(a)) for a in [TAU*i/20 for i in range(21)]],.020,5,wd(0x8a5a34),angle=60)
    rn=random.Random(3)
    for i in range(14):a=rn.random()*TAU;r=rn.uniform(.75,1.15);x,z=r*math.sin(a)*.8,r*math.cos(a);t=rn.random()*3;tb(m,[(x-.10*math.cos(t),.015,z-.10*math.sin(t)),(x+.10*math.cos(t),.022,z+.10*math.sin(t))],.009,0xe0bc58,4,1)
    return m
def k_line():
    m=M_('k_line')
    for s in(-1,1):tb(m,[(s*1.8,-.02,0),(s*1.81,1.1,0),(s*1.8,2.14,0)],.052,DK,8,2);tb(m,[(s*1.8,2.02,-.26),(s*1.8,2.02,.26)],.026,DK,6,1)
    Y=lambda x:2.0-.10*math.cos(x/1.8*math.pi/2);m.tube([V3(x,Y(x),0) for x in [-1.8+3.6*i/12 for i in range(13)]],.010,4,wd(0xe0d8c0),angle=60)
    def cloth(x0,w,h,c,sh=0):
        R=[]
        for i in range(7):
            x=x0+w*(i/6-.5);R.append([V3(x*(1-.0),Y(x)-h*u,.030*math.sin(x*11+u*3)*(.3+u)+.012*s) for u,s in((0,1),(.33,1),(.67,1),(1,1),(1,-1),(.67,-1),(.33,-1),(0,-1))])
        m.loft(R,lambda co,n,t:C(c)*lerp(.70,1.08,sstep(-.6,.8,n.z*.6+n.y*.4+.2)),angle=60)
        for q in(-.38,.38):bx(m,(.020,.085,.040),(x0+w*q,Y(x0+w*q)+.005,0),0xc89a5a,bev=0)
    cloth(-1.22,.56,.80,0xf4f0e6);cloth(-.42,.50,.62,0xc8443a);cloth(.36,.62,.96,0x3f6fae);cloth(1.16,.46,.66,0xe8c050);return m
def k_shed():
    m=M_('k_shed');rn=random.Random(5)
    for a,w,off in((0,2.6,1.10),(math.pi,2.6,1.10),(math.pi/2,2.2,1.30),(-math.pi/2,2.2,1.30)):
        n=round(w/.26);R=RY(a)
        for i in range(n):
            x=-w/2+w/n*(i+.5)
            if a==0 and abs(x)<.46:continue
            m.box((w/n-.012,2.02+rn.uniform(-.02,.03),.05),wd(vr(OAK if rn.random()<.7 else LTW,.12)),bevel=0,M=R@TR(x,1.02,off-.025))
        for x in(-w/2,w/2):m.box((.12,2.12,.12),wd(DK),bevel=.012,segs=1,M=R@TR(x*.985,1.06,off-.03)) if a in(0,math.pi) else None
    for i in range(3):bx(m,(.285,1.72,.045),(-.29+.29*i,.90,1.10),vr(0x7a5230,.08),bev=.006)
    for y in(.42,1.42):bx(m,(.86,.10,.030),(0,y,1.135),DK,bev=.006);bx(m,(.30,.045,.012),(-.36,y,1.156),IR,paint=irn(),bev=0)
    bx(m,(.10,1.86,.10),(-.49,.93,1.09),DK,bev=.010);bx(m,(.10,1.86,.10),(.49,.93,1.09),DK,bev=.010);bx(m,(1.14,.12,.12),(0,1.86,1.10),DK,bev=.010);m.tube([V3(.30+.05*math.sin(a),.94+.05*math.cos(a),1.150) for a in [TAU*i/10 for i in range(11)]],.011,5,irn(),angle=60)
    for r in range(5):
        for i in range(6):
            z0=-1.42+2.86*r/5;z1=z0+.68;y=lambda z:2.17-.16*z+.035;x=-1.52+3.04*(i+.5)/6;c=vr(0x6a4a30,.16);w=3.04/6-.014;m.loft([[V3(x+s*w/2,y(z)+h+.030*q,z) for s,h in((-1,0),(1,0),(1,.028),(-1,.028))] for z,q in((z0,0),(z1,1))],wd(c),angle=30)
    m.lathe([(0,0),(.26,.02),(.18,.06),(0,.08)],10,lambda co,n,t:C(0x5a8a3a)*lerp(.7,1.15,sstep(0,1,n.y)),M=TR(.7,2.20,-.5)@RX(.16),angle=60);return m
def k_mound():
    m=M_('k_mound');m.lathe([(0,-.05),(1.0,-.05),(.94,.05),(.70,.17),(.36,.24),(0,.25)],16,lambda co,n,t:lerp(C(0x4a3422),C(0x9a7850),sstep(-.1,.95,n.y))*(1+.20*noise(co,7)),deform=lambda v,a:V3(v.x*(1+.10*math.sin(a*3)),v.y*(1+.20*math.sin(a*5+1)*min(1,math.hypot(v.x,v.z)*1.4)*(math.hypot(v.x,v.z)<.96)),v.z*.86*(1+.08*math.cos(a*4))),angle=50)
    for i,(x,z,s) in enumerate(((.34,.24,.12),(-.42,-.10,.14),(.05,-.38,.10),(-.12,.44,.09),(.66,-.18,.08))):rocky(m,(x,.15-.12*math.hypot(x,z),z),(s,s*.6,s*.85),vr(0x5a4028,.1),i,6,4)
    for i in range(3):tb(m,[(-.5+.4*i,.10,.55-.2*i),(-.44+.4*i,.22,.60-.2*i),(-.30+.4*i,.16,.68-.2*i)],.014,0x7a5a3a,5,3)
    return m
def g_keg():        # a powder keg: tarred staves, a red band with a flame on it, a fuse out of its bung
    m=M_('g_keg');n=14
    m.lathe([(.245,.0),(.262,.012),(.292,.16),(.305,.31),(.292,.46),(.262,.608),(.245,.62)],n*2,lambda co,nn,t:C([0x4a3626,0x5a4230,0x42301f,0x523c2a][int(t%(n*2))//2%4])*(1.0 if int(t)%2 else .90)*lerp(.60,1.25,sstep(-.8,.9,nn.y*.4+nn.z*.45+nn.x*.15)),caps=False,angle=40);m.lathe([(0,.0),(.25,.0)][::-1],14,wd(0x3a2a1c),angle=40);m.lathe([(.248,.62),(.236,.622),(.232,.598),(0,.598)],18,wd(0x6a4e34),caps=False,angle=30)
    for y,r in((.07,.274),(.165,.297),(.455,.297),(.55,.274)):m.lathe([(r-.004,y-.020),(r+.008,y-.018),(r+.008,y+.018),(r-.004,y+.020)],20,irn(0x3c3e48),caps=False,angle=30)
    m.lathe([(.300,.205),(.311,.212),(.314,.31),(.311,.408),(.300,.415)],24,wd(0xb8281e,.6,1.25),caps=False,angle=40)
    for a in(0,TAU/3,2*TAU/3):
        F=[(0,-.066),(.040,-.052),(.054,-.014),(.036,.022),(.040,.052),(.014,.030),(-.004,.082),(-.022,.026),(-.046,.044),(-.050,-.006),(-.038,-.052)];M=RY(a)@TR(0,.31,.317);m.mesh([M@V3(x,y,0) for x,y in F]+[M@V3(0,-.012,.004)],[(i,(i+1)%len(F),len(F)) for i in range(len(F))],flat3(0xffd24a),ao=0,angle=80)
    ro(m,[(.040,.596),(.044,.64),(.030,.655),(0,.655)],(.09,0,0),0x8a6a44,10);P=spline([V3(.09,.64,0),V3(.09,.70,.0),V3(.13,.755,.02),V3(.19,.745,.05),V3(.215,.79,.05)],4);m.tube(P,.0125,6,lambda co,nn,t:C(0xe8dcc0 if int((co.y+co.x)*60)%2 else 0xb8a47c)*lerp(.7,1.15,sstep(-.6,.9,nn.y)),angle=70,ao=.3);lit(m,m.lathe([(0,-.022),(.020,-.008),(.018,.012),(0,.040)],7,flat3(0xffa030),M=TR(*P[-1]),ao=0),253);lit(m,m.lathe([(0,-.010),(.011,.002),(0,.030)],6,flat3(0xfff0a0),M=TR(P[-1].x,P[-1].y,P[-1].z+.012),ao=0),253);return m
