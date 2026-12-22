# The working parts of a dungeon (Build 16.38): gates, doors, stairs, levers, traps. From js/delve.js.
from p_dun import *
def d_gate():
    m=M_('d_gate');z=lambda co,n,t:lerp(.52,1.22,sstep(-.8,.9,n.y*.6+n.z*.5+n.x*.2))
    for i in range(-3,4):
        x=i*.58;m.loft([[V3(x+a*w,y,b*w) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((.02,.010),(.26,.075),(.34,.060),(3.75,.060))],z,zone=0,angle=30)
    for y in(.72,1.62,2.52,3.36):m.box((3.86,.110,.050),z,bevel=.012,segs=1,M=TR(0,y,.062),zone=0);[ro(m,[(.040,0),(.030,.022),(0,.030)],(i*.58,y,.087),0,6,lambda co,n,t:1.25,RX(math.pi/2),zone=0) for i in range(-3,4)]
    m.box((3.96,.26,.24),z,bevel=.026,segs=1,M=TR(0,3.72,0),zone=0);return m
def d_door():
    m=M_('d_door');n=7
    for i in range(n):m.box((3.84/n-.012,3.52,.17),wd(vr(0x7a5230,.12)),bevel=.014,segs=1,M=TR(-1.92+3.84/n*(i+.5),1.77,0))
    for s in(-1,1):
        for y in(.42,1.80,3.18):m.box((3.86,.19,.028),irn(0x454955),bevel=.010,segs=1,M=TR(0,y,s*.098));[ro(m,[(.044,0),(.034,.024),(0,.034)],(-1.62+.54*k,y,s*.112),0,7,irn(0x6a6e7a),RY(0 if s>0 else math.pi)@RX(math.pi/2)) for k in range(7)]
        plate(m,[(-.30,.36),(.30,.36),(.30,-.20),(0,-.44),(-.30,-.20)],0,.040,brs(),M=TR(0,1.62,s*.100)@RY(0 if s>0 else math.pi),bevel=.012);M=TR(0,1.62,s*.100)@RY(0 if s>0 else math.pi);ro(m,[(.062,0),(.062,.004),(0,.005)],(0,.05,.041),0,10,flat3(0x1a1210),M@RX(math.pi/2) if 0 else None) if 0 else None
        m.box((.055,.17,.006),flat3(0x1a1210),bevel=0,M=M@TR(0,-.05,.042),ao=0);m.lathe([(0,0),(.060,0),(.060,.006),(0,.006)],10,flat3(0x1a1210),M=M@TR(0,.055,.039)@RX(math.pi/2),ao=0)
        for x in(-.72,.72):m.tube([V3(x+.13*math.sin(a),1.50+.13*math.cos(a),s*.150) for a in [TAU*i/12 for i in range(13)]],.022,6,irn(),angle=60);ball(m,.045,irn(),M=TR(x,1.64,s*.12),seg=8,rows=5)
    return m
def d_block():
    m=M_('d_block');z=stn(0x8a8a96);m.box((3.0,2.2,3.0),z,bevel=.07,segs=1,M=TR(0,1.10,0));m.box((3.12,.26,3.12),stn(0x9c9ca8),bevel=.05,segs=1,M=TR(0,2.10,0));m.box((3.12,.26,3.12),stn(0x7c7c88),bevel=.05,segs=1,M=TR(0,.14,0))
    for a in range(4):
        M=RY(a*math.pi/2)@TR(0,0,1.5);plate(m,[(-1.10,.45),(1.10,.45),(1.10,1.78),(-1.10,1.78)],-.02,.035,stn(0x767684),M=M,bevel=.012);plate(m,[(-1.0,.55),(1.0,.55),(1.0,1.68),(-1.0,1.68)],.030,.046,stn(0x9494a2),M=M,bevel=.008)
        for s in(-1,1):m.tube([M@V3(s*.70+.0,1.42-.62*(i/8),.05+.13*math.sin(math.pi*i/8)) for i in range(9)],.042,7,brs(),angle=60)
        plate(m,[(0,1.42),(.24,1.11),(0,.80),(-.24,1.11)],.040,.066,brs(),M=M,bevel=.010)
    return m
def d_blade():
    m=M_('d_blade');m.box((.62,.34,.40),irn(0x3a3e4a),bevel=.03,segs=1,M=TR(0,.12,0));tb(m,[(0,.05,0),(0,-2.35,0)],.052,IR,8,1,irn());ro(m,[(.075,-1.2),(.095,-1.16),(.095,-1.04),(.075,-1.0)],(0,0,0),BR,8,brs(),caps=False)
    n=18;O=[(1.10*math.sin(a),-3.22-.98*math.cos(a)) for a in [lerp(-1.62,1.62,i/n) for i in range(n+1)]];I=[(.92*math.sin(a),-2.86-.46*math.cos(a)) for a in [lerp(-1.62,1.62,i/n) for i in range(n+1)]];MID=[((o[0]*.78+i_[0]*.22),(o[1]*.78+i_[1]*.22)) for o,i_ in zip(O,I)]
    st=irn(0xb4bac8,1.6);ed=irn(0xeef2fa,1.4);k=n+1
    for s in(-1,1):
        V=[V3(x,y,s*.050) for x,y in I]+[V3(x,y,s*.042) for x,y in MID]+[V3(x,y,0) for x,y in O];F=[]
        for i in range(n):F+=[(i,i+1,k+i+1,k+i),(k+i,k+i+1,2*k+i+1,2*k+i)]
        V+=[V3(0,-2.30,s*.05)];F+=[(3*k,i+1,i) for i in range(n)];ob=m.mesh(V,F,lambda co,nn,t:lerp(st(co,nn,t),ed(co,nn,t),sstep(.70,1.0,math.hypot(co.x/1.10,(co.y+3.22)/.98))),angle=24)
        import bmesh as _b
        if sum(p.normal.z*s for p in ob.data.polygons)<0:ob.data.flip_normals()
    ro(m,[(0,-.09),(.16,-.09),(.20,-.05),(.20,.05),(.16,.09),(0,.09)],(0,-2.52,0),BR,12,brs(),RX(math.pi/2));return m
def d_spikes():
    m=M_('d_spikes')
    for a in(-1,0,1):
        for b in(-1,0,1):ro(m,[(.13,0),(.155,.10),(.120,.16),(.105,.55),(0,1.04)],(a*1.1,0,b*1.1),0xaab0be,6,lambda co,n,t:lerp(C(0x4a4e5c),C(0xe8ecf6),sstep(.15,1.0,co.y))*lerp(.7,1.2,sstep(-.7,.9,n.z*.6+n.x*.5)),angle=24)
    return m
def d_spikebase():
    m=M_('d_spikebase');m.box((3.66,.05,3.66),irn(0x4a4c58,.8),bevel=.014,segs=1,M=TR(0,.012,0))
    for a in(-1,0,1):
        for b in(-1,0,1):ro(m,[(.30,.036),(.29,.060),(.215,.060),(.205,.040)],(a*1.1,0,b*1.1),IR,12,irn(0x6a6e7c),caps=False);ro(m,[(.215,.040),(0,.040)],(a*1.1,0,b*1.1),0,12,flat3(0x0c0a10),ao=0)
    for s in(-1,1):
        for q in(-1,1):nail(m,(s*1.72,.036,q*1.72),RX(-math.pi/2),.045)
    return m
def _frame(m):
    z=ZS();n=9;R=1.16;yc=1.62
    for s in(-1,1):
        for i in range(4):blk(m,(.34 if i%2 else .30,.390,.40 if i%2 else .36),(s*(R+.16),.205+.395*i,.04))
        blk(m,(.44,.11,.46),(s*(R+.17),yc+.02,.04),k=1.08)
    for i in range(n):a0=math.pi*(i/n-.5);a1=math.pi*((i+1)/n-.5);k=1.10 if i==n//2 else RND.uniform(.88,1.06);r1=R+.34+(.08 if i==n//2 else 0);m.loft([[V3(q*math.sin(a),yc+.08+q*math.cos(a),zz) for q,a in((R,a0+.014),(R,a1-.014),(r1,a1-.014),(r1,a0+.014))] for zz in(-.05,.22)],lambda co,nn,t,k=k:z(co,nn,t)*k,zone=0,angle=30,bevel=.018,segs=1)
    return [(-R,0),(R,0),(R,yc+.08)]+[(R*math.sin(a),yc+.08+R*math.cos(a)) for a in [math.pi/2-math.pi*i/12 for i in range(1,12)]]+[(-R,yc+.08)]
def d_up():
    m=M_('d_up');P=_frame(m);lit(m,m.loft([[V3(x,y,z) for x,y in P] for z in(.012,.020)],lambda co,n,t:lerp(C(0x8ab8d8),C(0xf4fbff),sstep(.5,2.4,co.y)),angle=20,ao=0))
    for i in range(4):h=.19*(i+1);blk(m,(2.26,h,.36),(0,h/2,1.24-.34*i),k=.92+.05*i,bev=.024)
    return m
def d_down():
    m=M_('d_down');P=_frame(m);m.loft([[V3(x,y,z) for x,y in P] for z in(.012,.020)],lambda co,n,t:lerp(C(0x05050a),C(0x14141e),sstep(1.6,.2,co.y)),angle=20,ao=0)
    for i in range(4):y=.86-.24*i;w=1.12-.09*(3-i);m.loft([[V3(s*w*(1+.03*k),y+(.035 if k==0 else -.060),.030+.012*i) for s in(-1,1)] for k in(0,1)],lambda co,n,t,i=i:C(0x8a8a96)*(.18+.16*i),closed=False,caps=False,angle=180,ao=0)
    for ob,*_ in m.parts:
        if len(ob.data.polygons)<=2 and ob.data.polygons[0].normal.z<0:ob.data.flip_normals()
    blk(m,(2.5,.10,.42),(0,.03,.24),k=1.0);blk(m,(2.3,.06,.30),(0,.02,.62),k=.9);return m
def d_lever():
    m=M_('d_lever');tb(m,[(0,-.02,0),(0,.40,0),(0,.80,0)],lambda u:.052-.014*u,IR,8,2,irn(0x5a5e6c));ro(m,[(.040,.62),(.058,.65),(.058,.78),(.040,.81)],(0,0,0),0xa8322e,9,flat3(0xa8322e),caps=False);ball(m,.075,lambda co,n,t:C(0xd8463a)*lerp(.6,1.25,sstep(-.6,.9,n.y+n.z*.4)),M=TR(0,.85,0),seg=11,rows=7);return m
def d_leverbase():
    m=M_('d_leverbase');bx(m,(.58,.16,.44),(0,.08,0),0x7a7e8c,paint=stn(0x7a7e8c),bev=.024);bx(m,(.44,.36,.30),(0,.32,0),0x4a4e5c,paint=irn(0x4a4e5c),bev=.028)
    for s in(-1,1):plate(m,[(-.20,.42)]+[(.20*math.sin(a),.50+.13*math.cos(a)) for a in(-1.3,-.65,0,.65,1.3)]+[(.20,.42)],.085,.130,brs(),M=RY(0 if s>0 else math.pi),bevel=.008);nail(m,(-.15,.24,s*.152),RY(0 if s>0 else math.pi),.024);nail(m,(.15,.24,s*.152),RY(0 if s>0 else math.pi),.024)
    m.box((.36,.02,.075),flat3(0x14121a),bevel=0,M=TR(0,.502,0),ao=0);return m
def d_key():
    m=M_('d_key');B=irn(0xc8ccd8,1.5);B=brs()
    m.tube([V3(.11*math.sin(a),.14+.10*math.cos(a),0) for a in [TAU*i/16 for i in range(17)]],.028,7,B,angle=60);ro(m,[(.026,-.30),(.030,-.28),(.026,.0),(.045,.02),(.045,.045),(.026,.06)],(0,0,0),BR,9,B,caps=True)
    for y,w in((-.27,.13),(-.20,.10)):bx(m,(w,.045,.030),(w/2,y,0),BR,paint=B,bev=.006)
    for a in range(3):bx(m,(.030,.10,.024),(.055*math.sin(TAU*a/3),.14+.050*math.cos(TAU*a/3),0),BR,RZ(-TAU*a/3),paint=B,bev=.006)
    return m
def d_plinth():
    m=M_('d_plinth');blk(m,(.84,.14,.84),(0,.07,0),k=.95);ro(m,[(.34,.14),(.36,.20),(.27,.26),(.235,.34),(.225,.70),(.26,.76),(.36,.82),(.37,.90),(0,.90)],(0,0,0),0,8,None,None,zone=0,angle=26)
    m.tube([V3(.30*math.sin(a),.905,.30*math.cos(a)) for a in [TAU*i/16 for i in range(17)]],.016,5,brs(),angle=60);return m
def d_lectern():
    m=M_('d_lectern');bx(m,(.60,.10,.50),(0,.05,0),DK,bev=.020);turned(m,(0,.08,0),.74,.060,DK,10);M=TR(0,.90,.02)@RX(.42);m.box((.62,.040,.46),wd(OAK),bevel=.012,segs=1,M=M);m.box((.62,.045,.030),wd(DK),bevel=.008,segs=1,M=M@TR(0,.035,.22))
    m.box((.46,.030,.32),wd(0x7a2a2a),bevel=.008,segs=1,M=M@TR(0,.035,-.01))
    for s in(-1,1):m.loft([[M@V3(s*x,.052+.030*math.sin(math.pi*min(1,x/.21))*1.0,z) for x in(.005,.06,.12,.18,.215)]+[M@V3(s*x,.050,z) for x in(.215,.005)] for z in(-.155,.135)],lambda co,n,t:C(0xf4e8cc)*lerp(.75,1.04,sstep(-.2,.9,n.y)),angle=40);[m.mesh([M@V3(s*(.045+.13*a),.0835,-.11+.036*k+.006*b) for a,b in((0,0),(1,0),(1,1),(0,1))],[(0,1,2,3) if s<0 else (3,2,1,0)],flat3(0x6a5040),ao=0) for k in range(6)]
    cy(m,.028,.025,.12,(.24,.965,-.13),CRM,8,flat3(0xf4eccf));flame(m,(.24,1.085,-.13),.24,1,3);return m
def d_brazier0():
    m=M_('d_brazier0')
    for i in range(3):a=TAU*i/3+.3;tb(m,[(.13*math.sin(a),.72,.13*math.cos(a)),(.19*math.sin(a),.38,.19*math.cos(a)),(.33*math.sin(a),0,.33*math.cos(a))],.024,IR,6,3,irn())
    m.tube([V3(.20*math.sin(a),.35,.20*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.016,5,irn(),angle=60);ro(m,[(0,.66),(.16,.67),(.31,.81),(.365,.96),(.385,.99),(.36,1.0),(.33,.95),(0,.92)],(0,0,0),IR,14,irn(0x4a4048,1.3))
    for i in range(11):a=i*2.4;r=.27*math.sqrt(i/11);rocky(m,(r*math.sin(a),.90,r*math.cos(a)),(.075,.055,.07),0x3a3230,i,6,4)
    return m
def d_flame():
    m=M_('d_flame');flame(m,(0,-.10,0),2.0,4,6);return m
def d_plate():
    m=M_('d_plate');bx(m,(2.76,.05,2.76),(0,.018,0),0x5a5a62,paint=stn(0x5a5a62),bev=.016);bx(m,(2.52,.09,2.52),(0,.048,0),0xb0a25a,paint=stn(0xb8aa60),bev=.026)
    m.tube([V3(.80*math.sin(a),.094,.80*math.cos(a)) for a in [TAU*i/28 for i in range(29)]],.030,5,brs(),angle=60)
    for a in range(4):M=RY(a*math.pi/2);m.loft([[M@V3(x*w,y,z) for x,y in((-1,.088),(0,.112),(1,.088))] for z,w in((.18,.02),(.46,.12),(.72,.01))],brs(),angle=30)
    return m
def d_dart():
    m=M_('d_dart');bx(m,(2.30,.04,2.30),(0,.012,0),0x3a2e28,paint=stn(0x3a2e28),bev=.012);bx(m,(2.08,.07,2.08),(0,.036,0),0x7a6048,paint=stn(0x7a6048),bev=.022)
    for a in range(4):M=RY(a*math.pi/2);bx(m,(.09,.012,.62),(0,.074,0),0x2a2020,M@TR(0,0,.62),paint=flat3(0x3a2a24),bev=0) if 0 else m.box((.09,.012,.62),flat3(0x3a2a24),bevel=0,M=M@TR(0,.072,.56),ao=0)
    ro(m,[(.26,.070),(.25,.085),(.16,.085),(.15,.070)],(0,0,0),IR,14,irn(),caps=False);ro(m,[(.16,.074),(0,.074)],(0,0,0),0,12,flat3(0x120e10),ao=0);return m
def d_cracked():
    m=M_('d_cracked');rn=random.Random(4);P=[(-1.86,-1.86),(-.5,-1.86),(.7,-1.86),(1.86,-1.86),(1.86,-.4),(1.86,.8),(1.86,1.86),(.4,1.86),(-.9,1.86),(-1.86,1.86),(-1.86,.5),(-1.86,-.7)];Q=[(-.62,-.45),(.42,-.62),(.70,.36),(-.20,.62)]
    T=[[P[0],P[1],Q[0],P[11]],[P[1],P[2],Q[1],Q[0]],[P[2],P[3],P[4],Q[1]],[P[4],P[5],Q[2],Q[1]],[P[5],P[6],P[7],Q[2]],[P[7],P[8],Q[3],Q[2]],[P[8],P[9],P[10],Q[3]],[P[10],P[11],Q[0],Q[3]],[Q[0],Q[1],Q[2],Q[3]]]
    m.box((3.72,.02,3.72),flat3(0x0c0a0e),bevel=0,M=TR(0,.006,0),ao=0)
    for t in T:
        cx,cz=sum(p[0] for p in t)/len(t),sum(p[1] for p in t)/len(t);c=vr(0x5e564e,.14);q=[(cx+(x-cx)*.945,cz+(z-cz)*.945) for x,z in t];ty=rn.uniform(-.018,.018);m.loft([[V3(x*k+cx*(1-k),y+ty*(x-cx),z*k+cz*(1-k)) for x,z in q] for y,k in((.0,1),(.050,1),(.066,.97))],stn(c),angle=30)
    return m
def d_urn():
    m=M_('d_urn');urn(m,(0,0,0),1.28,0x8a7660,0x4a3a30);return m
def d_pegs():
    m=M_('d_pegs');bx(m,(2.4,.16,.06),(0,1.6,.04),OAK,bev=.014)
    for i in range(3):tb(m,[(-.8+.8*i,1.60,.06),(-.8+.8*i,1.62,.20)],.026,DK,7,1);ball(m,.036,wd(DK),M=TR(-.8+.8*i,1.62,.21),seg=7,rows=4)
    return m
def d_bedroll():
    m=M_('d_bedroll');m.loft([[V3(-.42*w,y,z),V3(.42*w,y,z),V3(.40*w,y+h,z),V3(0,y+h*1.25,z),V3(-.40*w,y+h,z)] for z,y,w,h in((-.95,0,.96,.05),(-.5,0,1,.085),(.5,0,1,.085),(1.0,0,.97,.05))],lambda co,n,t:C(0x8a4a3a)*lerp(.66,1.12,sstep(-.4,.9,n.y)),angle=40)
    m.loft([[V3(-.43,y,z),V3(.43,y,z),V3(.43,y+.012,z),V3(-.43,y+.012,z)] for z,y in((-.22,.100),(.02,.110),(.10,.106))],flat3(0xe0d0a8),angle=40);m.lathe([(0,-.36),(.10,-.34),(.125,-.1),(.125,.1),(.10,.34),(0,.36)],10,lambda co,n,t:C(0xc8b48a)*lerp(.66,1.12,sstep(-.6,.9,n.y)),M=TR(0,.12,-.80)@RZ(math.pi/2),angle=60);return m
def d_exit():
    m=M_('d_exit');_frame(m);R=1.16;yc=1.70;n=8;w=2*R/n
    for i in range(n):
        x0=-R+w*i+.006;x1=x0+w-.012;top=lambda x:yc+math.sqrt(max(0,R*R-x*x))-.005;c=vr(0x7a4e2c,.12);plate(m,[(x0,.02),(x1,.02),(x1,top(min(R-.02,x1))),((x0+x1)/2,top((x0+x1)/2)),(x0,top(max(-R+.02,x0)))],.012,.075,wd(c),bevel=.008)
    for y,h in((.42,.15),(1.42,.15),(2.20,.13)):
        W=R-.03 if y<yc else math.sqrt(R*R-(y-yc)**2)-.05;m.box((2*W,h,.020),irn(0x454955),bevel=.007,segs=1,M=TR(0,y,.085))
        for k in range(6):ro(m,[(.030,0),(.022,.018),(0,.025)],(-W*.88+W*1.76*k/5,y,.094),0,6,irn(0x6a6e7a),RX(math.pi/2))
    m.box((.022,2.80,.012),flat3(0x1a1210),bevel=0,M=TR(0,1.42,.074),ao=0)
    for s in(-1,1):m.tube([V3(s*.17+.075*math.sin(a),1.13+.075*math.cos(a),.112) for a in [TAU*i/12 for i in range(13)]],.015,6,brs(),angle=60);ball(m,.030,brs(),M=TR(s*.17,1.21,.10),seg=8,rows=5)
    return m
