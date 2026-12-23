# The creatures of the Far Lands (Build 16.37): seventy-two of them, three to a land. Six frames, but every one is modelled for itself
# from the same dress the game always gave it (js/farbeasts.js): its colours, crests, horns, plates, and for the masters a crown.
from b_others import *
Z=json.load(open('/home/claude/hd/farz.json'))
LT=lambda h,k:sum(int(min(255,max(0,((h>>s)&255)*k)))<<s for s in(16,8,0))
MX=lambda a,b,t:sum(int(lerp((a>>s)&255,(b>>s)&255,t))<<s for s in(16,8,0))
def pc(h,p,n,a=.72,b=1.10,k=1):return C(h)*SHD(p,n,a,b)*k,255
def crownp(m,c,r,col,n=7,h=.62,gem=0xe84a5a,tilt=0):
    M=TR(*c)@RX(tilt);P=lambda co,nn,t:C(col)*(.62+.62*(.5+.5*nn.y))+C(0xffffff)*.16*sstep(.7,.95,nn.y*.6+nn.z*.6);k=n*4;top=[(h*r if i%4==0 else h*r*.42 if i%4==2 else h*r*.60) for i in range(k)];out=[1.10 if i%4==0 else 1.0 for i in range(k)]
    ring=lambda q,y:[M@V3(q*math.sin(TAU*i/k),y,q*math.cos(TAU*i/k)) for i in range(k)];a=ring(r,0);b=[M@V3(r*(1+.10*out[i])*math.sin(TAU*i/k),top[i]*.5,r*(1+.10*out[i])*math.cos(TAU*i/k)) for i in range(k)];c_=[M@V3(r*(1+.22*out[i])*math.sin(TAU*i/k),top[i],r*(1+.22*out[i])*math.cos(TAU*i/k)) for i in range(k)];m.loft([a,b,c_],P,caps=False,zone=None,angle=35);m.loft([[M@(M.inverted()@v*.90+V3(0,.0,0)) for v in q][::-1] for q in(a,b,c_)],lambda co,nn,t:C(col)*.45,caps=False,zone=None,angle=35)
    m.lathe([(r*1.00,-r*.10),(r*1.09,-r*.07),(r*1.09,r*.07),(r*1.02,r*.10)],24,P,M=M,zone=None,angle=35,caps=False)
    for i in range(n):q=TAU*i/n;ball(m,r*.085,lambda co,nn,t:lerp(C(gem),C(0xffffff),.55*sstep(.4,.95,nn.y)),M=M@TR(r*1.09*math.sin(q),0,r*1.09*math.cos(q)),seg=8,rows=5,zone=None);ball(m,r*.075,P,M=M@TR(r*1.33*math.sin(q),h*r*1.04,r*1.33*math.cos(q)),seg=7,rows=5,zone=None)
def spots(b,n,gap,ok,col,r0,r1,seed=1,lift=.0025):b.decals([(q,blot(random.Random(i+seed*99).uniform(r0,r1),7,.16,i),lambda p,n_,h=(col if not isinstance(col,(list,tuple)) else col[i%len(col)]):C(h)*SHD(p,n_),255,lift) for i,(q,n_) in enumerate(b.scatter(n,gap,ok,seed=seed))])
# ------------------------------------------------------------------ striders: raptors, and birds too big to fly
def strider(name,o,master):
    G=o.get;g=G('g',.27);leg=G('leg',.7);nl=G('neck',g*1.9);h=G('hd',g*.62)*1.10;bk=G('beak',0);col,bel=o['col'],G('bel') or LT(o['col'],1.35);dk=LT(col,.62);lc=G('legCol',dk);cr=G('crest');H=leg+g*.35;fan=G('tail')=='fan'
    N0=(0,H+.40*g,1.20*g);N1=(0,H+.40*g+nl*.50,1.20*g+nl*(.50 if not bk else .34));HD=(0,H+.40*g+nl,1.20*g+nl*(.66 if not bk else .40));hz=-.18*g
    B={'body':(None,(0,H,0)),'neck':('body',N0),'neck2':('neck',N1),'head':('neck2',HD),'jaw':('head',(0,HD[1]+.05*h,HD[2]+.45*h))}
    if fan:B['tail']=('body',(0,H+.25*g,-1.35*g))
    else:B['tail1']=('body',(0,H+.12*g,-1.35*g));B['tail2']=('tail1',(0,H+.10*g,-2.45*g));B['tail3']=('tail2',(0,H+.16*g,-3.5*g))
    for x,s in((1,'L'),(-1,'R')):
        B['l1'+s]=('body',(x*.56*g,H-.05*g,hz));B['l2'+s]=('l1'+s,(x*.66*g,H-.05*g-leg*.36,hz+leg*.22));B['l3'+s]=('l2'+s,(x*.60*g,leg*.22,hz-leg*.15))
        if G('wing') or bk:B['w1'+s]=('body',(x*.80*g,H+.42*g,.45*g))
    b=rig(name,B,blend=.18*g,kind='bird',stride=1,hit='peck' if bk else 'bite',walk=[[f'l1{s}',f'l2{s}',f'l3{s}',[x*.60*g,0,hz+leg*.03]] for x,s in((1,'L'),(-1,'R'))])
    b.group(.25*g).ell('body',(0,H,.10*g),(.92*g,.94*g,1.40*g),k=.3*g).ell('body',(0,H+.05*g,-.70*g),(.78*g,.80*g,1.05*g),k=.3*g).ell('body',(0,H+.05*g,.85*g),(.66*g,.70*g,.70*g),k=.3*g)
    b.group(.25*g).chain(['body','neck','neck2'],[(0,H+.25*g,.95*g),N0,N1,HD],[.52*g,.44*g,.30*g,.27*g],.15*g)
    if not fan:b.group(.2*g).chain(['tail1','tail2','tail3'],[(0,H+.12*g,-1.20*g),(0,H+.10*g,-2.45*g),(0,H+.16*g,-3.5*g),(0,H+.34*g,-4.7*g)],[.56*g,.33*g,.17*g,.03*g if not G('club') else .12*g],.12*g)
    else:b.group(.2*g).cap('tail',(0,H+.15*g,-1.10*g),(0,H+.45*g,-1.75*g),.46*g,.20*g,.1*g)
    b.group(.16*g).both(lambda x:(b.cap('l1'+('L' if x>0 else 'R'),(x*.56*g,H-.02*g,hz),(x*.66*g,H-.05*g-leg*.36,hz+leg*.22),.44*g,.20*g,.1*g),b.cap('l2'+('L' if x>0 else 'R'),(x*.66*g,H-.05*g-leg*.36,hz+leg*.22),(x*.60*g,leg*.22,hz-leg*.15),.20*g,.105*g,.08*g),b.cap('l3'+('L' if x>0 else 'R'),(x*.60*g,leg*.22,hz-leg*.15),(x*.60*g,.10*g,hz+leg*.02),.105*g,.10*g,.06*g),[b.cap('l3'+('L' if x>0 else 'R'),(x*.60*g,.10*g,hz+leg*.02),(x*(.60*g+a*.42*g),.065*g,hz+leg*.02+c*.75*g),.095*g,.062*g,.04*g) for a,c in((-.62,.80),(0,1),(.62,.80),(0,-.42))]));LEG=b.cur
    sided(lambda x,s:b.piece('l3'+s,lambda m:[claw(m,(x*(.60*g)+a*x*.42*g,.075*g,hz+leg*.02+c*.75*g),(a*x*.5,-.12,1 if c>0 else -1),.24*g,.052*g,0x2e2620) for a,c in((-.62,.80),(0,1),(.62,.80),(0,-.42))]))
    X,Y,Zz=HD;E=G('eye');ir=E if E is not None else (0xe8b030 if not bk else 0xd87a20)
    if bk:
        b.group(.10*g).ell('head',(0,Y+.42*h,Zz+.30*h),(.78*h,.80*h,.92*h),k=.05);L=(3.1 if bk>1 else 1.75)*h;bc=G('beakCol',0xe8b040);BP=lambda co,n,t:C(bc)*(.70+.45*(.5+.5*n.y));y0,z0=Y+.42*h,Zz+1.02*h
        def beakm(m):
            m.loft([[V3(w*math.sin(a),y+q*math.cos(a),z) for a in[TAU*j/12 for j in range(12)]] for z,y,w,q in((z0-.10*h,y0-.02*h,.44*h,.36*h),(z0+L*.30,y0+.02*h,.34*h,.32*h),(z0+L*.68,y0-.10*h,.19*h,.20*h),(z0+L*.94,y0-.34*h,.07*h,.11*h),(z0+L*.98,y0-.52*h,.012*h,.02*h))],BP,zone=None,angle=50);[ball(m,1,hexc(0x2a1a10),M=TR(x*.24*h,y0+.16*h,z0+L*.24)@Matrix.Diagonal((.03*h,.04*h,.10*h,1)),seg=7,rows=4,zone=None,ao=0) for x in(1,-1)]
            if cr is not None and not G('comb'):[feather(m,(.10*h*i,Y+1.05*h-.05*h*abs(i),Zz-.05*h),(.28*i,.80,-.75),h*(1.55-.18*abs(i)),.20*h,cr if i%2==0 else LT(cr,.75),bend=.35) for i in(-2,-1,0,1,2)]
            if G('comb'):[ball(m,1,lambda co,n,t:C(G('comb'))*(.72+.45*(.5+.5*n.y)),M=TR(0,Y+(1.28-.05*i)*h,Zz+(.78-.36*i)*h)@Matrix.Diagonal((.15*h,(.38-.05*i)*h,.30*h,1)),seg=12,rows=8,zone=None) for i in range(4)];[ball(m,1,lambda co,n,t:C(G('comb'))*(.72+.45*(.5+.5*n.y)),M=TR(x*.16*h,Y-.22*h,Zz+1.02*h)@Matrix.Diagonal((.13*h,.32*h,.15*h,1)),seg=10,rows=7,zone=None) for x in(1,-1)]
        b.piece('head',beakm);b.piece('jaw',lambda m:m.loft([[V3(w*math.sin(a),y+q*math.cos(a),z) for a in[TAU*j/10 for j in range(10)]] for z,y,w,q in((z0-.10*h,y0-.34*h,.36*h,.14*h),(z0+L*.35,y0-.32*h,.25*h,.12*h),(z0+L*.80,y0-.44*h,.05*h,.05*h),(z0+L*.86,y0-.45*h,.01*h,.01*h))],lambda co,n,t:C(LT(bc,.82))*(.70+.45*(.5+.5*n.y)),zone=None,angle=50));ep=(.72*h,Y+.60*h,Zz+.55*h)
    else:
        b.group(.10*g).ell('head',(0,Y+.38*h,Zz+.35*h),(.80*h,.76*h,.98*h),k=.05).cap('head',(0,Y+.30*h,Zz+1.0*h),(0,Y+.16*h,Zz+2.25*h),.56*h,.36*h,.06).both(lambda x:b.cap('head',(x*.50*h,Y+.92*h,Zz+.20*h),(x*.42*h,Y+.72*h,Zz+1.15*h),.17*h,.11*h,.03));b.group(.01).cap('jaw',(0,Y-.16*h,Zz+.80*h),(0,Y-.20*h,Zz+2.05*h),.38*h,.25*h,.03);tc=0xf6f0da
        b.piece('head',lambda m:[(tooth(m,(x*w*h,Y+y*h,Zz+z*h),(x*.12,-1,.05),.30*h,.075*h,tc),ball(m,1,hexc(0x140c0c),M=TR(x*.17*h,Y+.40*h,Zz+2.50*h)@Matrix.Diagonal((.05*h,.04*h,.06*h,1)),seg=7,rows=4,zone=None,ao=0)) for x in(1,-1) for w,y,z in((.20,-.06,2.42),(.29,-.08,2.02),(.36,-.08,1.58),(.41,-.06,1.18))]);b.piece('jaw',lambda m:[tooth(m,(x*w*h,Y-.08*h,Zz+z*h),(x*.12,1,.05),.24*h,.062*h,tc) for x in(1,-1) for w,z in((.16,2.16),(.24,1.80),(.31,1.36))]);ep=(.74*h,Y+.52*h,Zz+.80*h)
    q,gn=b.onskin(ep);d=V3(*gn).lerp(V3(0,.1,1),.30).normalized();ec=tuple(V3(*q)-V3(*gn)*.05*h);b.piece('head',lambda m:[eye(m,(x*ec[0],ec[1],ec[2]),.215*h*(1.15 if bk else 1),(x*d.x,d.y,d.z),iris=ir if ir!=0x16100e else 0xd8902a,pup=.50 if bk else .42,slit=0 if bk else 1) for x in(1,-1)])
    MK=[]
    if cr is not None and not bk:
        b.group(.015)
        for i in range(9):
            u=i/8;z=lerp(1.05,-1.25,u)*g;b.cap('body',(0,H+(.86-.25*abs(u-.45))*g,z),(0,H+(.86-.25*abs(u-.45))*g+(1.05-.55*u)*.72*g,z-.42*g),.15*g*(1.1-.4*u),.012*g,.02)
        for i in range(4):u=(i+.5)/4;p=V3(*N0).lerp(V3(*HD),u);b.cap('neck' if u<.5 else 'neck2',tuple(p+V3(0,.10*g,-.28*g)),tuple(p+V3(0,.50*g,-.70*g)),.105*g,.010*g,.02)
        MK.append(('crest',b.cur,cr))
    if G('plate'):
        b.group(.012);[b.ell('body',(0,H+.72*g,(.85-i*.56)*g),((.74-.06*abs(i-1.5))*g,.40*g,.36*g),R=RX(-.22),k=.008) for i in range(4)];[b.ell('tail1' if i<2 else 'tail2',(0,H+(.42-.12*i)*g,(-1.55-.62*i)*g),((.46-.09*i)*g,.24*g,.32*g),R=RX(-.15),k=.008) for i in range(3)] if not fan else 0;MK.append(('plate',b.cur,G('plate')))
    if G('club'):
        b.group(.02).ell('tail3',(0,H+.36*g,-4.85*g),(.46*g,.40*g,.52*g),k=.05);MK.append(('club',b.cur,G('club')));b.piece('tail3',lambda m:[horn(m,[(.38*g*math.sin(a)*q,H+.36*g+.34*g*math.cos(a),-4.85*g+z*g),(.72*g*math.sin(a)*q,H+.36*g+.62*g*math.cos(a),-4.88*g+z*g)],.13*g,LT(G('club'),1.15),0xf4ecd8,k=3) for a in(0,1.3,-1.3,2.5,-2.5) for q,z in((1,0),)])
    if G('wing') or bk:
        wc=G('wing') or LT(col,.80);b.group(.03).both(lambda x:b.ell('w1'+('L' if x>0 else 'R'),(x*.92*g,H+.22*g,-.05*g),(.18*g,.50*g,.86*g),k=.03));MK.append(('wing',b.cur,wc));sided(lambda x,s:b.piece('w1'+s,lambda m:[feather(m,(x*(.98-.04*i)*g,H+(.40-.20*i)*g,-.35*g),(x*.10,-.10-.10*i,-1),(1.45-.16*i)*g,.21*g,wc if i%2 else LT(wc,.80),up=V3(x,.2,0),bend=.10) for i in range(4)]))
    if fan:b.piece('tail',lambda m:[feather(m,(.10*g*i,H+(.46-.02*abs(i))*g,-1.60*g),(.27*i,.62,-.80),(2.25-.18*abs(i))*g,.27*g,(cr if cr is not None else dk) if i%2 else col,up=V3(0,.6,.8),bend=.22) for i in range(-3,4)])
    if G('horn'):b.piece('head',lambda m:[horn(m,[(x*.42*h,Y+.95*h,Zz+.10*h),(x*.78*h,Y+1.55*h,Zz-.35*h),(x*1.05*h,Y+2.05*h,Zz-.25*h),(x*1.02*h,Y+2.55*h,Zz+.15*h)],.24*h,G('horn'),LT(G('horn'),1.1) if G('horn')<0xc00000 else 0xffffff,ring=6) for x in(1,-1)])
    if G('crown'):b.piece('head',lambda m:crownp(m,(0,Y+1.02*h,Zz+.18*h),.62*h,G('crown'),tilt=-.10))
    if G('stripe'):b.mark('stripe',lambda P:np.where((P[:,1]>H-.15*g)&(P[:,2]<N1[2])&(P[:,2]>-3.6*g),np.sin(P[:,2]/g*4.6+np.abs(P[:,0])/g*1.6+np.sin(P[:,1]/g*3)*.4)-.42-np.clip((H+.35*g-P[:,1])/g*1.3,0,2),-.1))
    ys=lambda z:np.interp(z,[-4.6*g,-1.4*g,0,1.2*g,N1[2],HD[2]+.2*h,HD[2]+2.3*h],[H+.10*g,H-.25*g,H-.42*g,H+.05*g,N1[1]-.10*g,Y+.05*h,Y+.12*h]);b.mark('belly',lambda P:ys(P[:,2])-P[:,1]-np.where((np.abs(P[:,0])>.55*g)&(P[:,1]<H-.2*g),9,0));b.mark('foot',lambda P:np.where((P[:,1]<leg*.42)&(np.abs(P[:,0])>.1*g),leg*.34+.02*np.sin(P[:,2]/g*9)*g-P[:,1],-.1))
    for nm,gr,c in MK:b.marks.append((nm,lambda P,L=[q for q in gr['p'] if q[0] in 'ce']:.008-np.min([b.prim(q,P) for q in L],0)))
    CM={nm:c for nm,_,c in MK}
    def paint(p,n,t):
        for nm in CM:
            if nm in t:return pc(CM[nm],p,n)
        if 'foot' in t:return pc(lc,p,n,k=1-.10*(math.sin(p.y/g*22)>.4))
        if 'stripe' in t:return pc(o['stripe'],p,n)
        return pc(bel,p,n) if 'belly' in t else pc(col,p,n,k=1-.10*sstep(H+.5*g,H+.95*g,p.y)*(p.z<g))
    b.skin(4600)
    if bk==0 and not G('stripe'):spots(b,30,.30*g,lambda q,n_:q[1]>H+.15*g and -3*g<q[2]<1.2*g,LT(col,.80),.06*g,.12*g,seed=len(name))
    b.bake(paint);return b
# ------------------------------------------------------------------ wyrms: snakes, eels, worms
def wyrm(name,o,master):
    G=o.get;r=G('r',.24);n=G('n',10);col,bel=o['col'],G('bel') or LT(o['col'],1.4);dk=LT(col,.6);L=r*1.42*n;ZH=2.5*r;NS=8;rib=G('rib');bony=rib is not None and not G('blind')
    B={'body':(None,(0,r,0)),'n1':('body',(0,r,.35*r)),'n2':('n1',(0,r,1.40*r)),'head':('n2',(0,r,ZH)),'jaw':('head',(0,.80*r,ZH+.35*r))}
    for i in range(NS):B[f's{i+1}']=('body' if i==0 else f's{i}',(0,lerp(r,.45*r,i/NS),-L*(i+.35)/NS))
    rad=lambda u:r*(1-.80*u**1.55);b=rig(name,B,blend=.55*r,kind='worm',r=r,n=NS)
    zs=[.35*r]+[-L*(i+.35)/NS for i in range(NS)]+[-L];pts=[(0,rad(max(0,-z/L))*.98 if z<0 else r,z) for z in zs];rr=[rad(max(0,-z/L)) if z<0 else r for z in zs];rr[-1]=.02*r
    b.group(.3*r).chain(['body']+[f's{i+1}' for i in range(NS)],pts,rr,.25*r).chain(['n1','n2'],[(0,r,.35*r),(0,r,1.40*r),(0,r,ZH)],[r,.90*r,.78*r],.2*r);h=r*1.12;MK=[]
    if G('blind'):
        b.group(.2*r).cap('head',(0,r,ZH),(0,r,ZH+.85*r),.80*r,.92*r,.1*r).cut('head',(0,r,ZH+1.75*r),(.60*r,.60*r,.55*r),k=.10*r);mo=G('mouth',0x7a2030)
        def ringmouth(m):
            for k,(R0,zz,nn) in enumerate(((.64,1.52,14),(.46,1.36,11),(.30,1.24,8))):[tooth(m,(R0*r*math.sin(a),r+R0*r*math.cos(a),ZH+zz*r),(-math.sin(a)*.8,-math.cos(a)*.8,.45),.26*r*(1-.15*k),.055*r) for a in[TAU*(j+.5*k)/nn for j in range(nn)]]
        b.piece('head',ringmouth)
    else:
        b.group(.2*r).ell('head',(0,r+.10*h,ZH+.35*h),(.88*h,.72*h,.95*h),k=.1*r).cap('head',(0,r+.05*h,ZH+.95*h),(0,r-.02*h,ZH+1.85*h),.60*h,.40*h,.12*r).both(lambda x:b.cap('head',(x*.52*h,r+.60*h,ZH+.20*h),(x*.40*h,r+.42*h,ZH+1.05*h),.16*h,.10*h,.06*r));b.group(.02*r).cap('jaw',(0,r-.48*h,ZH+.45*h),(0,r-.42*h,ZH+1.70*h),.42*h,.27*h,.06*r)
        q,gn=b.onskin((.66*h,r+.40*h,ZH+.85*h));d=V3(*gn).lerp(V3(0,.1,1),.25).normalized();ec=tuple(V3(*q)-V3(*gn)*.05*h);ir=G('eye',0xe8c030);b.piece('head',lambda m:[(eye(m,(x*ec[0],ec[1],ec[2]),.185*h,(x*d.x,d.y,d.z),iris=ir if ir!=0x16100e else 0xe8c030,pup=.4,slit=1.1),tooth(m,(x*.22*h,r-.18*h,ZH+1.95*h),(0,-1,.10),.42*h,.075*h),[tooth(m,(x*w*h,r-.22*h,ZH+z*h),(0,-1,.05),.20*h,.050*h) for w,z in((.32,1.62),(.38,1.30))],ball(m,1,hexc(0x140c0c),M=TR(x*.16*h,r+.18*h,ZH+2.18*h)@Matrix.Diagonal((.045*h,.035*h,.05*h,1)),seg=7,rows=4,zone=None,ao=0)) for x in(1,-1)]);b.piece('jaw',lambda m:[tooth(m,(x*.17*h,r-.30*h,ZH+1.78*h),(0,1,.1),.24*h,.055*h) for x in(1,-1)])
        if not bony:b.piece('jaw',lambda m:(T2(m,[(0,r-.24*h,ZH+1.2*h),(0,r-.20*h,ZH+2.0*h),(0,r-.24*h,ZH+2.6*h)],.045*h,2,zone=None,paint=lambda co,n,t:C(0xd84a5a)*(.8+.3*n.y),seg=6),[T2(m,[(0,r-.24*h,ZH+2.55*h),(x*.12*h,r-.30*h,ZH+2.95*h)],lambda u:.035*h*(1-.8*u),1,zone=None,paint=lambda co,n,t:C(0xd84a5a)*(.8+.3*n.y),seg=5) for x in(1,-1)]))
    if G('spike'):
        b.group(.01);k=1.55 if G('spike')>1 else 1.0
        for i in range(int(L/r*1.05)):z=.9*r-i*.95*r;u=max(0,-z/L);R=rad(u) if z<0 else r;bn='n1' if z>.35*r else 'body' if z>-L*.35/NS else f's{min(NS,max(1,int(-z/L*NS+.65)))}';y=(R*.98 if z<0 else r)+R*.80;b.cap(bn,(0,y,z),(0,y+R*(.95 if i%2 else .72)*k,z-R*.55),R*.24,R*.02,.02*r)
        MK.append(('spike',b.cur,G('spikeCol',dk)))
    if G('fin'):
        b.group(.012)
        for i in range(int(L/r*1.5)):z=-.2*r-i*.66*r;u=max(0,-z/L);R=rad(u);bn='body' if z>-L*.35/NS else f's{min(NS,max(1,int(-z/L*NS+.65)))}';y=R*1.78;b.cap(bn,(0,y,z),(0,y+R*(.75+.25*math.sin(i*2.1)),z-R*.55),R*.34,R*.08,.05*r,(.20,1,1)) if z>-L*.97 else 0
        b.both(lambda x:[b.cap('n1' if i<2 else 'body',(x*.78*r,.80*r,(.75-.22*i)*r),(x*(1.75-.22*i)*r,(.42-.05*i)*r,(.10-.55*i)*r),.26*r,.05*r,.05*r,(1,.24,1)) for i in range(3)]);b.cap(f's{NS}',(0,.30*r,-L*.98),(0,.95*r,-L-1.25*r),.24*r,.03*r,.04*r,(.25,1,1)).cap(f's{NS}',(0,.25*r,-L*.98),(0,-.0*r+.05*r,-L-1.05*r),.20*r,.03*r,.04*r,(.25,1,1));MK.append(('fin',b.cur,G('fin')))
    if G('frill'):
        b.group(.015);[b.cap('head',(x*.45*h*0+math.sin(a)*.45*h,r+.10*h+math.cos(a)*.45*h,ZH-.05*h),(math.sin(a)*1.75*h,r+.10*h+math.cos(a)*1.65*h,ZH-.55*h),.30*h,.12*h,.10*r,(1,1,.34)) for x in(1,) for a in(-1.75,-1.35,-.90,-.45,0,.45,.90,1.35,1.75)];MK.append(('frill',b.cur,G('frill')));b.piece('head',lambda m:[T2(m,[(math.sin(a)*.6*h,r+.10*h+math.cos(a)*.6*h,ZH+.10*h),(math.sin(a)*1.72*h,r+.10*h+math.cos(a)*1.62*h,ZH-.45*h)],lambda u:.045*h*(1-.6*u),1,zone=None,paint=lambda co,n,t:C(LT(G('frill'),.62))*(.8+.3*n.y),seg=5) for a in(-1.35,-.90,-.45,0,.45,.90,1.35)])
    if rib is not None:
        for i in range(12 if bony else 9):
            z=-(i+.35)*L/(13 if bony else 10);R=rad(-z/L)*1.05;y0=R*.95;bn='body' if z>-L*.35/NS else f's{min(NS,max(1,int(-z/L*NS+.65)))}';b.piece(bn,lambda m,z=z,R=R,y0=y0:[T2(m,[(x*R*math.sin(a),y0+R*math.cos(a),z-.20*R*math.sin(a)) for a in(.10,.6,1.1,1.6,2.1,2.5)],lambda u:R*.105*(1-.45*u),1,zone=None,paint=lambda co,n,t:C(rib if not bony else LT(col,1.04))*(.66+.5*(.5+.5*n.y)),seg=6) for x in(1,-1)])
    if G('horn'):b.piece('head',lambda m:[horn(m,[(x*.45*h,r+.65*h,ZH+.15*h),(x*.80*h,r+1.15*h,ZH-.45*h),(x*.90*h,r+1.40*h,ZH-1.15*h)],.20*h,G('horn'),LT(G('horn'),.6) if G('horn')>0x909090 else 0xe8dcc0,ring=7) for x in(1,-1)])
    if G('whisker'):b.piece('head',lambda m:[T2(m,[(x*.34*h,r-.02*h,ZH+1.95*h),(x*.80*h,r+.12*h,ZH+2.10*h),(x*1.15*h,r-.10*h,ZH+1.55*h),(x*1.45*h,r-.02*h,ZH+.95*h)],lambda u:.040*h*(1.05-u),3,zone=None,paint=lambda co,n,t:C(G('whisker'))*(.8+.3*n.y),seg=5) for x in(1,-1)])
    if G('crown'):b.piece('head',lambda m:crownp(m,(0,r+.72*h,ZH+.18*h),.55*h,G('crown'),tilt=-.05))
    if G('stripe'):b.mark('stripe',lambda P:np.where((P[:,2]<ZH+.2*r),np.sin(P[:,2]/r*2.35+np.abs(P[:,0])/r*.55)-.12-np.clip((.55-P[:,1]/r)*2,0,2)*np.where(P[:,2]<-.55*L,0,1),-.1))
    b.mark('belly',lambda P:np.where(P[:,2]>-L*1.0,np.interp(P[:,2],[-L,-.5*L,0,ZH,ZH+2*h],[.10*r,.26*r,.52*r,.60*r,r-.18*h])-P[:,1],-.1))
    if G('blind'):b.mark('mouth',lambda P:np.where(P[:,2]>ZH+.95*r,.60*r-np.hypot(P[:,0],P[:,1]-r),-.1))
    elif not bony:b.mark('mouth',lambda P:-1+0*P[:,0])
    for nm,gr,c in MK:b.marks.append((nm,lambda P,Lq=[q for q in gr['p'] if q[0] in 'ce']:.010-np.min([b.prim(q,P) for q in Lq],0)))
    CM={nm:c for nm,_,c in MK}
    def paint(p,n_,t):
        if 'mouth' in t:return pc(G('mouth',0x7a2030),p,n_,.5,.9)
        for nm in CM:
            if nm in t:return pc(CM[nm],p,n_)
        sc=1-.12*(math.sin(p.z/r*9.2)>.55)
        if 'belly' in t:return pc(bel,p,n_,k=sc)
        return pc(o['stripe'],p,n_) if 'stripe' in t else pc(col,p,n_,.68,1.12,k=1-.10*((math.sin(p.z/r*9.2+math.atan2(p.x,p.y-r)*4)>.5)))
    b.skin(5200);b.bake(paint);return b
# ------------------------------------------------------------------ floaters: bells, eyes, rays, seeds and lights
def floater(name,o,master):
    G=o.get;r=G('r',.36);Y=G('y',1.25);n=G('arms',6);col,top=o['col'],G('top') or LT(o['col'],1.3);al=G('armLen',r*1.5)*(1.15 if G('armLen') is None else 1);tall=G('tall',.78);ac,tip=G('armCol',LT(col,.8)),G('tip',top);ray=G('wing') is not None and tall<.6;seed=G('blind') and not G('stripe') and not G('core') ;hv=G('eyeball') is not None;st=G('stripe');sk=G('skirt')
    B={'body':(None,(0,Y,0)),'bell':('body',(0,Y,0))}
    for i in range(n):
        a=TAU*i/n+.3;R=r*(.55 if not ray else .22);p=(R*math.sin(a),Y-r*(.40 if not ray else .16),R*math.cos(a)-(0 if not ray else .35*r));B[f'a{i+1}']=('body',p);B[f'b{i+1}']=(f'a{i+1}',(p[0]*1.12,p[1]-al*.5,p[2]*1.12))
    if G('wing') is not None:
        for x,s in((1,'L'),(-1,'R')):B['w1'+s]=('bell',(x*r*.72,Y+(.05*r if ray else .15*r),0));B['w2'+s]=('w1'+s,(x*r*(1.45 if ray else 1.35),Y+(.05*r if ray else .35*r),-.05*r))
    b=rig(name,B,blend=.10*r,kind='float',arms=n,ray=int(bool(ray)));TC=lambda c,k=1:lambda co,nn,t:C(c)*k*(.74+.36*(.5+.5*nn.y))
    def bell(m):
        if hv:                                    # an eye, with lids, and not much else
            m.lathe([(r*math.sin(a),r*tall*1.12*-math.cos(a)) for a in[math.pi*i/16 for i in range(17)]],28,lambda co,nn,t:lerp(C(col),C(top),sstep(-.3*r,.75*r,co.y-Y+.12*r*noise(co,7)))*(.74+.36*(.5+.5*nn.y)) if not st else (C(st) if math.sin(math.atan2(co.x,co.z-.2*r)*5+(co.y-Y)*6/r)>.25 and co.z<.55*r else lerp(C(col),C(top),sstep(-.3*r,.75*r,co.y-Y)))*(.74+.36*(.5+.5*nn.y)),M=TR(0,Y,0),zone=None,angle=70)
            eye(m,(0,Y,.50*r),.60*r,(0,.02,1),iris=o['eyeball'],pup=.36,ir=.66,rim=LT(col,.5),white=0xf6f2ea,deep=.86,gl=V3(.4,.7,.5))
            for s_,q in((1,.0),(-1,.12)):
                P=[V3(.70*r*math.sin(a),Y+s_*(.52*r*math.cos(a)**.8 if math.cos(a)>0 else 0)+(-.06*r if s_>0 else 0),.62*r+.40*r*math.cos(a)) for a in[lerp(-1.5,1.5,j/10) for j in range(11)]];T2(m,P,lambda u:r*(.115 if s_>0 else .085)*math.sin(math.pi*min(1,.12+.88*u*(1-u)*4))**.5+.01*r,2,zone=None,paint=TC(LT(col,.72)),seg=8)
            for i in range(14):a=2.4+i*.29;q=V3(math.sin(a),.35*math.sin(i*2.3),math.cos(a)).normalized();ball(m,r*(.05+.03*(i%3)),TC(LT(top,1.02)),M=TR(q.x*r*.97,Y+q.y*r*tall*1.08,q.z*r*.97),seg=8,rows=5,zone=None)
        elif ray:                                 # flat, wide, looking down
            m.loft([[V3(w*math.sin(a),Y+(.24*r*q+.05*r)*max(-.55,math.cos(a)),z) for a in[TAU*j/18 for j in range(18)]] for z,w,q in((1.15*r,.10*r,.25),(1.05*r,.45*r,.6),(.70*r,.78*r,1.0),(.10*r,.92*r,1.15),(-.55*r,.66*r,.9),(-1.05*r,.28*r,.5),(-1.35*r,.08*r,.2))],lambda co,nn,t:(C(top) if nn.y>-.15 else C(LT(col,1.02)))*(.74+.36*(.5+.5*nn.y)),zone=None,angle=60);[eye(m,(x*.60*r,Y+.16*r,.78*r),.14*r,(x*.55,.35,.75),iris=0x4a8ad8,pup=.55) for x in(1,-1)];T2(m,[(0,Y,-1.2*r),(0,Y+.05*r,-2.0*r),(0,Y-.05*r,-3.0*r)],lambda u:.07*r*(1-.8*u),3,zone=None,paint=TC(col),seg=6)
            for i in range(9):ball(m,r*.055,TC(col,1.0),M=TR((i%3-1)*.34*r,Y+.27*r-.05*r*abs(i%3-1),(.35-.38*(i//3))*r)@Matrix.Diagonal((1.4,.3,1.4,1)),seg=8,rows=4,zone=None,ao=0)
        else:
            sc=n if n>5 else 8;pr=[(0,1),(.30,.955),(.58,.81),(.82,.55),(.96,.20),(1.0,-.12),(.95,-.38)];prof=[(p*r,q*r*tall) for p,q in pr[::-1]];df=lambda v,a:V3(v.x*(1+.045*math.cos(a*sc)*sstep(.4*r,-.4*r*tall,v.y)),v.y-.07*r*(.5+.5*math.cos(a*sc))*sstep(0,-.38*r*tall,v.y),v.z*(1+.045*math.cos(a*sc)*sstep(.4*r,-.4*r*tall,v.y)))
            cf=lambda co:(C(st) if st and math.sin(math.atan2(co.x,co.z)*5)>.1 else lerp(C(col),C(top),sstep(-.35*r,.8*r,co.y-Y)));m.lathe(prof,sc*4,lambda co,nn,t:cf(co)*(.76+.34*(.5+.5*nn.y)),deform=df,M=TR(0,Y,0),zone=None,angle=70,caps=False);m.lathe([(p*.90*r,q*.86*r*tall-.02*r) for p,q in pr],sc*4,lambda co,nn,t:C(LT(col,.55)),deform=df,M=TR(0,Y,0),zone=None,angle=70,caps=False,ao=.4)
            for i in range(10):a=i*2.4;q=.30+.42*((i*.618)%1);ball(m,r*(.055+.030*(i%2)),TC(LT(top,1.05)),M=TR(r*q*math.sin(a)*1.02,Y+r*tall*math.sqrt(max(0,1-q*q))*1.0,r*q*math.cos(a)*1.02),seg=8,rows=5,zone=None,ao=.3)
            if sk:                                # frills hanging under the rim
                m.loft([[V3((q+.05*math.cos(a*sc*2)*u)*r*math.sin(a),Y+(-.34-.30*u-.05*math.cos(a*sc))*r*tall/.78,(q+.05*math.cos(a*sc*2)*u)*r*math.cos(a)) for a in[TAU*j/(sc*6) for j in range(sc*6)]] for u,q in((0,.90),(.5,.98),(1,.88))],TC(sk),caps=False,zone=None,angle=60)
            if not G('blind'):[eye(m,(x*.40*r,Y+.02*r,.86*r),.150*r,(x*.42,.05,.9),iris=G('eye',0x2a5a8a) if G('eye',1)!=0x16100e else 0x2a5a8a,pup=.60) for x in(1,-1)];mouth(m,[(-.14*r,Y-.20*r,.955*r),(0,Y-.25*r,.98*r),(.14*r,Y-.20*r,.955*r)],.018*r)
            if seed:                              # a seed on its parachute
                for i in range(26):z=1-(i+.5)/26*1.15;a=i*2.4;q=math.sqrt(max(0,1-z*z));d=V3(q*math.cos(a),z,q*math.sin(a));p=V3(0,Y+.45*r*tall,0);T2(m,[p+d*.5*r,p+d*1.9*r+V3(0,.35*r,0)],lambda u:.012*r+.004*r,1,zone=None,paint=hexc(0xfdfaf0),seg=4,ao=0);[T2(m,[p+d*1.88*r+V3(0,.34*r,0),p+d*1.88*r+V3(0,.34*r,0)+(d+V3(math.cos(k*2.1),math.sin(k*1.3),math.sin(k*2.1))*.8).normalized()*.34*r],lambda u:.010*r*(1-.7*u),1,zone=None,paint=hexc(0xffffff),seg=3,ao=0) for k in range(4)]
        if G('core'):ball(m,.36*r,lambda co,nn,t:lerp(C(G('core')),C(0xffffff),.5*(.5+.5*nn.y)),M=TR(0,Y-.30*r*tall/.78,0),seg=16,rows=10,zone=None,ao=0);[T2(m,[(.30*r*math.sin(a),Y-.30*r,.30*r*math.cos(a)),(.44*r*math.sin(a+.4),Y-.62*r,.44*r*math.cos(a+.4)),(.30*r*math.sin(a+.8),Y-.92*r,.30*r*math.cos(a+.8))],lambda u:.055*r*(1-.7*u),3,zone=None,paint=TC(LT(G('core'),.92)),seg=6,ao=.2) for a in(0,2.1,4.2)]
        if G('spike'):[horn(m,[(.70*r*math.sin(a),Y+.62*r*tall/.78,.70*r*math.cos(a)-.05*r),(1.0*r*math.sin(a),Y+1.05*r*tall/.78,1.0*r*math.cos(a)-.1*r),(1.05*r*math.sin(a),Y+1.42*r*tall/.78,1.05*r*math.cos(a)-.1*r)],.12*r,G('spike'),LT(G('spike'),1.6),k=3) for a in[TAU*i/7+.45 for i in range(7)] if not hv or math.cos(a)<.5]
        if G('crown'):crownp(m,(0,Y+(.80 if not hv else .84)*r*tall/.78,0),.48*r,G('crown'))
        if G('halo'):m.loft([[V3((1.18+.055*math.cos(q))*r*math.sin(a),Y+(1.05+.055*math.sin(q))*r,(1.18+.055*math.cos(q))*r*math.cos(a)) for q in[TAU*j/8 for j in range(8)]] for a in[TAU*i/36 for i in range(37)]],lambda co,nn,t:C(G('halo'))*(.92+.15*nn.y),caps=False,zone=None,angle=60,ao=0);[horn(m,[(1.2*r*math.sin(a),Y+1.08*r,1.2*r*math.cos(a)),(1.38*r*math.sin(a),Y+1.12*r,1.38*r*math.cos(a))],.05*r,G('halo'),0xffffff,k=2,seg=6) for a in[TAU*i/12 for i in range(12)]]
    b.piece('bell',bell)
    if G('wing') is not None:
        wc=G('wing')
        for x,s in((1,'L'),(-1,'R')):
            if ray:
                f=lambda m,u0,u1,x=x:m.loft([[V3(x*u*r,Y+(.05+.20*q**2.2)*r+math.sin(g)*(lerp(.27,.055,q**.75))*(1.0 if math.sin(g)>0 else .62)*(.80+.20*math.cos(g))*r,((z0+z1)/2+(z0-z1)/2*math.cos(g))*r) for g in[TAU*k/14 for k in range(14)]] for u,q,z0,z1 in[(u,(u-.5)/1.75,lerp(.78,-.50,((u-.5)/1.75)**1.5),lerp(-.66,-.86,(u-.5)/1.75)-.10*math.sin(math.pi*min(1,(u-.5)/1.75*1.6))) for u in[lerp(u0,u1,j/9) for j in range(10)]]],lambda co,nn,t:lerp(C(top) if nn.y>-.1 else C(col),C(wc)*(.92 if nn.y<-.1 else 1),sstep(1.55*r,2.10*r,abs(co.x)))*(.74+.36*(.5+.5*nn.y)),zone=None,angle=60)
                b.piece('w1'+s,lambda m,f=f:f(m,.55,1.46));b.piece('w2'+s,lambda m,f=f:f(m,1.44,2.25))
            else:
                b.piece('w1'+s,lambda m,x=x:(T2(m,[(x*.70*r,Y+.15*r,0),(x*1.05*r,Y+.42*r,-.02*r),(x*1.38*r,Y+.36*r,-.05*r)],.06*r,2,zone=None,paint=TC(LT(wc,.8)),seg=7),[feather(m,(x*(.80+.15*i)*r,Y+(.26+.03*i)*r,-.02*r),(x*(.10+.10*i),-.42,-.55),(.80+.05*i)*r,.13*r,wc if i%2 else LT(wc,.88),bend=.12) for i in range(4)]));b.piece('w2'+s,lambda m,x=x:[feather(m,(x*(1.38+.05*i)*r,Y+(.36+.02*i)*r,-.05*r),(x*(.35+.20*i),-.35+.13*i,-.55+.05*i),(.90+.05*i)*r,.13*r,wc if i%2 else LT(wc,.88),bend=.12) for i in range(5)])
    for i in range(n):
        a=TAU*i/n+.3;p=V3(*B[f'a{i+1}'][1]);q=V3(*B[f'b{i+1}'][1]);e=V3(q.x*1.05,p.y-al*1.02,q.z*1.05);w=r*(.115 if not seed else .035);o_=V3(math.sin(a),0,math.cos(a));P1=[p+V3(0,.10*r,0),p.lerp(q,.5)+o_*.06*r,q];P2=[q,q.lerp(e,.5)-o_*.07*r,e]
        b.piece(f'a{i+1}',lambda m,P1=P1,w=w:T2(m,P1,lambda u:w*(1-.32*u),2,zone=None,paint=TC(ac),seg=7));b.piece(f'b{i+1}',lambda m,P2=P2,w=w,e=e:(T2(m,P2,lambda u:w*(.68-.52*u),3,zone=None,paint=lambda co,nn,t,y0=P2[0].y,y1=e.y:lerp(C(ac),C(tip),sstep(y0,y1,co.y))*(.74+.36*(.5+.5*nn.y)),seg=7),ball(m,w*(.42 if not seed else 1.4),TC(tip,1.04),M=Matrix.Translation(e),seg=7,rows=5,zone=None)))
        if hv:b.piece(f'a{i+1}',lambda m,P1=P1,w=w,o_=o_:[ball(m,w*.30,TC(LT(tip,1.05)),M=Matrix.Translation(P1[0].lerp(P1[2],t)-o_*w*.85),seg=7,rows=4,zone=None,ao=0) for t in(.35,.6,.85)])
    s=b;V=[];s.P=np.zeros((0,3),F32);s.N=s.P;s.T=np.zeros((0,3),int);s.tag=[];s.ao=lambda P,N,*k:np.ones(len(P));s.weights=lambda P,*k:(np.zeros(len(P),int),np.zeros(len(P),int),np.zeros(len(P)));s.bake(lambda *k:(1,255));return b
# ------------------------------------------------------------------ hulks: trolls, ogres, statues, straw and stone
def hulk(name,o,master):
    G=o.get;col,bel=o['col'],G('bel') or LT(o['col'],1.25);dk=LT(col,.62);fist=G('fist',dk);kilt=G('kilt',dk);who=name.split('_',1)[1]
    stone=G('crack') is not None and not G('moss');straw=who=='shire_b';statue=who=='empire_b';wood=who.startswith('elder');bone=who.startswith('godbones');rough=.018 if stone or wood else 0
    B={'body':(None,(0,.600,0)),'mid':('body',(0,.900,0)),'head':('mid',(0,1.440,.150)),'jaw':('head',(0,1.440,.235))}
    for x,s in((1,'L'),(-1,'R')):B['a1'+s]=('mid',(x*.545,1.300,0));B['a2'+s]=('a1'+s,(x*.690,.930,.040));B['a3'+s]=('a2'+s,(x*.700,.560,.100));B['l1'+s]=('body',(x*.215,.580,0));B['l2'+s]=('l1'+s,(x*.240,.330,.050));B['l3'+s]=('l2'+s,(x*.240,.095,-.010))
    b=rig(name,B,blend=.10,kind='tree',heavy=1,brute=1,walk=[[f'l1{s}',f'l2{s}',f'l3{s}',[x*.240,0,.050]] for x,s in((1,'L'),(-1,'R'))])
    if rough:
        f0=b.field;b.field=lambda P,f0=f0:f0(P)+rough*(np.abs(np.sin(P[...,0]*11+P[...,1]*7))+np.abs(np.sin(P[...,1]*12.5-P[...,2]*9+1.3))+np.abs(np.sin(P[...,2]*13+P[...,0]*6+2.1))-1.55)
    w=.86 if straw or bone else 1.0;b.group(.10).ell('body',(0,.640,0),(.335*w,.215,.270*w),k=.12).ell('mid',(0,.880,.035),(.400*w,.300,.325*w),k=.14).ell('mid',(0,1.140,.015),(.470*w,.270,.315*w),k=.14).both(lambda x:b.ell('mid',(x*.440,1.290,-.015),(.215,.190,.210),k=.08)).ell('mid',(0,1.370,-.060),(.290,.150,.200),k=.10)
    b.group(.07).both(lambda x:(b.cap('a1'+('L' if x>0 else 'R'),(x*.545,1.280,0),(x*.690,.930,.040),.150*w,.118*w,.08),b.cap('a2'+('L' if x>0 else 'R'),(x*.690,.930,.040),(x*.700,.560,.100),.125*w,.152*w,.06)));b.group(.03)
    def hand(x):
        s='a3'+('L' if x>0 else 'R');b.ell(s,(x*.700,.460,.115),(.150,.130,.145),k=.03);[b.cap(s,(x*(.700+i*.078),.415,.190),(x*(.700+i*.082),.345,.175),.050,.044,.02) for i in(-1,0,1)];b.cap(s,(x*.590,.490,.170),(x*.580,.410,.235),.048,.040,.02)
    b.both(hand);FS=b.cur;b.group(.07).both(lambda x:(b.cap('l1'+('L' if x>0 else 'R'),(x*.205,.580,0),(x*.240,.330,.050),.185*w,.135*w,.07),b.cap('l2'+('L' if x>0 else 'R'),(x*.240,.330,.050),(x*.240,.095,-.010),.140*w,.112*w,.05)));b.group(.03).both(lambda x:(b.ell('l3'+('L' if x>0 else 'R'),(x*.240,.066,.060),(.128,.072,.190),k=.03),[b.ell('l3'+('L' if x>0 else 'R'),(x*(.240+i*.072),.048,.225),(.042,.044,.056),k=.012) for i in(-1,0,1)]));FT=b.cur
    # the head: a face by the look of the thing
    b.group(.05).ell('head',(0,1.545,.175),(.185,.180,.185),k=.05).ell('head',(0,1.590,.315),(.170,.040,.062),k=.03);b.group(.04).ell('head',(0,1.500,.350),(.046,.056,.062),k=.03).both(lambda x:b.ell('head',(x*.105,1.485,.275),(.070,.062,.070),k=.03));b.group(.015).ell('jaw',(0,1.405,.265),(.140,.062,.115),k=.03)
    if not(stone or straw or statue or wood):b.group(.02).both(lambda x:b.cap('head',(x*.165,1.560,.160),(x*.315,1.640,.100),.046,.008,.02,(1,1,.55)))
    MK=[('fist',FS,fist),('foot',FT,fist)]
    if G('moss'):
        b.group(.01);rnd=random.Random(len(name)+7)
        for i in range(13):a=i*2.4;q=.30+.16*rnd.random();b.ell('mid',(q*1.35*math.sin(a),1.36+.10*rnd.random()-abs(math.sin(a))*.06,-.04+q*.62*math.cos(a)),(.095,.070,.095),k=.02)
        b.both(lambda x:[b.ell('a1'+('L' if x>0 else 'R'),(x*(.60+.03*i),1.22-.10*i,.02-.03*i),(.075,.060,.075),k=.02) for i in(0,1)]);MK.append(('moss',b.cur,G('moss')))
    q,gn=b.onskin((.082,1.550,.360));ec=tuple(V3(*q)-V3(*gn)*.012);ir=G('eye');ir=0xe8b030 if ir in(None,0x16100e) else ir;glow=stone or wood or master
    b.piece('head',lambda m:[eye(m,(x*ec[0],1.545,ec[2]),.0330,(x*.30,.02,.95),iris=ir,pup=.40 if not statue else .02,rim=0x16100e if not statue else LT(col,.7)) for x in(1,-1)])
    tk=0xf4ecd4
    if G('tusk'):b.piece('jaw',lambda m:[horn(m,[(x*.092,1.420,.345),(x*.120,1.455,.385),(x*.118,1.540,.392)],.026,tk,0xffffff,k=4) for x in(1,-1)])
    elif not(straw or statue):b.piece('jaw',lambda m:[tooth(m,(x*a,1.440,.372-abs(a)*.35),(0,1,.1),.034,.0115,tk if not(stone or wood) else LT(col,1.2)) for x in(1,-1) for a in(.028,.075)])
    if statue:b.piece('head',lambda m:([m.lathe([(.200,-.018),(.206,0),(.200,.018)],24,lambda co,n,t:C(0xd9b85a)*(.7+.45*(.5+.5*n.y)),deform=lambda v,a:V3(v.x*.96,v.y,v.z*1.0),M=TR(0,1.640,.165)@RX(-.12),zone=None,angle=40,caps=False)],[m.lathe([(.001,-.050),(.026,-.012),(.022,.022),(.001,.052)],6,lambda co,n,t:C(0xd9b85a)*(.7+.45*(.5+.5*n.y)),M=TR(.206*math.sin(a),1.665,.165+.206*math.cos(a))@RY(a)@RX(-.5)@RZ(.5 if a<math.pi else -.5),zone=None,angle=40) for a in[TAU*i/14+.2 for i in range(14)]]))
    if straw:
        b.piece('head',lambda m:[T2(m,[V3(x,1.425+.016*math.cos(x*22),.388-abs(x)*.45)+V3(0,d,0) for d in(.020,-.020)],.0045,1,zone=None,paint=hexc(0x3a2418),seg=5,ao=0) for x in(-.10,-.06,-.02,.02,.06,.10)])
        def tuft(m,c,d,n,L,sp,seed):straws(m,c,d,n,L*2.2,.10,seed,sp)
        import f_foe;straws=f_foe.straws;[b.piece('a2'+s,lambda m,x=x:straws(m,(x*.700,.570,.100),(0,-1,.1),20,.16,.12,3,.9)) for x,s in((1,'L'),(-1,'R'))];b.piece('mid',lambda m:straws(m,(0,1.44,.02),(0,1,.1),26,.17,.20,5,1.5,1));[b.piece('l2'+s,lambda m,x=x:straws(m,(x*.240,.150,0),(0,-1,0),20,.12,.11,8,.6)) for x,s in((1,'L'),(-1,'R'))]
    if G('hat'):b.piece('head',lambda m:(m.lathe([(.0,-.004),(.315,-.030),(.335,-.018),(.320,.0),(.190,.020)],26,lambda co,n,t:C(G('hat'))*(.68+.45*(.5+.5*n.y)),deform=lambda v,a:V3(v.x,v.y+.030*math.cos(a*2+.6),v.z),M=TR(0,1.675,.160)@RX(-.10),zone=None,angle=40),m.tube(spline([V3(0,1.680,.160),V3(.01,1.80,.150),V3(.045,1.90,.110),V3(.120,1.96,.050)],5),lambda u:.185*(1-u)**.8+.008,18,lambda co,n,t:C(LT(G('hat'),.95))*(.68+.45*(.5+.5*n.y)),zone=None,angle=60),m.lathe([(.180,-.020),(.192,-.016),(.186,.030),(.172,.034)],24,lambda co,n,t:C(0xb83a34)*(.7+.4*(.5+.5*n.y)),M=TR(0,1.700,.158)@RX(-.10),zone=None,angle=40,caps=False)))
    if G('horn'):b.piece('head',lambda m:[horn(m,[(x*.140,1.665,.150),(x*.290,1.710,.120),(x*.370,1.820,.130),(x*.350,1.930,.200)],.052,G('horn'),LT(G('horn'),1.15) if G('horn')<0xd0d0d0 else 0xffffff,ring=6) for x in(1,-1)])
    if G('antler'):
        def an(m):
            for x in(1,-1):
                horn(m,[(x*.105,1.690,.130),(x*.190,1.820,.070),(x*.330,1.950,.040),(x*.400,2.120,.080)],.034,G('antler'),LT(G('antler'),1.35),k=6)
                for A,Bp,Cp in(((.165,1.785,.085),(.190,1.850,.190),(.170,1.940,.250)),((.280,1.900,.050),(.400,1.930,.100),(.490,2.010,.130)),((.350,1.990,.040),(.300,2.090,.010),(.300,2.190,.030))):horn(m,[(x*q[0],q[1],q[2]) for q in(A,Bp,Cp)],.022,G('antler'),LT(G('antler'),1.35),k=4)
        b.piece('head',an)
    if G('crown'):b.piece('head',lambda m:crownp(m,(0,1.705,.160),.165,G('crown'),tilt=-.08))
    if G('spike'):
        sc=G('spikeCol',0xdfe8f0);k=1.45 if G('spike')>1 else 1.0
        def sp(m):
            rnd=random.Random(5)
            for i in range(11):
                a=rnd.uniform(-1.0,1.0);u=i/10;p=V3(.30*a*(1-.3*u),1.42-.42*u,-.175-.10*math.sin(u*3)+.05*abs(a));d=V3(a*.55,.75-.55*u,-.80).normalized();L=rnd.uniform(.16,.26)*k;R=.050*rnd.uniform(.8,1.2);M=Matrix.Translation(p)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();m.lathe([(R*.85,-.05),(R,L*.35),(R*.62,L*.78),(0,L)],6,lambda co,n,t:C(sc)*(.66+.50*(.5+.5*n.y))+C(0xffffff)*.14*sstep(.6,.95,n.y),M=M@RY(i),zone=None,angle=20)
            for x in(1,-1):
                for j in range(3):M=TR(x*(.50+.05*j),1.42-.06*j,-.06+.06*j)@RZ(-x*(.5+.25*j));m.lathe([(.040,-.04),(.046,.05*k),(.028,.12*k),(0,.17*k)],6,lambda co,n,t:C(sc)*(.66+.50*(.5+.5*n.y)),M=M,zone=None,angle=20)
        b.piece('mid',sp)
    if G('belt'):b.piece('body',lambda m:(T2(m,[(.345*math.sin(a),.770+.012*math.cos(a*2),.018+.288*math.cos(a)) for a in[TAU*i/26 for i in range(27)]],.036,1,zone=None,paint=lambda co,n,t:C(G('belt'))*(.7+.42*(.5+.5*n.y)),seg=8,squash=.6),m.box((.110,.095,.034),lambda co,n,t:C(0xd9a441)*(.7+.45*(.5+.5*n.y)),.012,M=TR(0,.770,.320),zone=None)))
    if G('kilt') or G('belt') or not(stone or wood or statue or bone):
        def kl(m):
            rnd=random.Random(3);n=30;H=[.13*rnd.random()*(1 if i%2 else .45) for i in range(n)];ring=lambda y,rx,rz,k,o_=0:[V3((rx-o_)*math.sin(TAU*j/n)*(1+.03*math.cos(j*1.9)*k),y+H[j]*k,.012+(rz-o_)*math.cos(TAU*j/n)*(1+.03*math.cos(j*1.9)*k)) for j in range(n)];R=[ring(y,rx,rz,k) for y,rx,rz,k in((.760,.325,.272,0),(.640,.372,.318,.1),(.500,.405,.350,.5),(.385,.425,.368,1))]
            m.loft(R,lambda co,nn,t:C(kilt)*(.64+.50*(.5+.5*nn.y))*(1+.10*noise(co,14)),caps=False,zone=None,angle=60);m.loft([[v-V3(v.x,0,v.z).normalized()*.008 for v in q][::-1] for q in R],lambda co,nn,t:C(LT(kilt,.45)),caps=False,zone=None,angle=60)
        b.piece('body',kl)
    if G('club'):
        CQ=lambda co,n,t:C(G('club'))*(.60+.60*(.5+.5*n.y))*(1+.15*noise(co,12));b.piece('a3R',lambda m:(m.tube(spline([V3(-.700,.470,-.02),V3(-.700,.450,.30),V3(-.700,.440,.70),V3(-.700,.450,1.05)],4),lambda u:lerp(.044,.125,u**1.6)*(1+.06*math.sin(u*20)),12,CQ,zone=None,angle=50),[horn(m,[(-.700+.10*math.sin(a),.445+.10*math.cos(a),z),(-.700+.21*math.sin(a),.445+.21*math.cos(a),z+.02)],.030,0x9a9aa0,0xe8e8ee,k=2) for a,z in((0,.86),(2.0,.92),(4.1,.84),(1.0,1.0),(3.1,.98),(5.2,.97))]))
    cr=G('crack')
    if cr is not None:
        def ck(P):x,y,z=P[:,0],P[:,1],P[:,2];a=np.abs(np.sin(x*8.5+np.sin(y*9+z*3)*.9+.5));c=np.abs(np.sin(y*7.5+np.sin(x*8-z*4)*.9+1.1));return np.where((y>.62)&(y<1.36)&((z>.05)|(np.abs(x)>.45)),.045-np.minimum(a,c)*.42-np.where(np.sin(x*3.1+y*4.3)<-.25,.2,0),-.1)
        b.mark('crack',ck)
    if G('stripe'):b.mark('stripe',lambda P:np.where((P[:,1]>.70),np.sin(P[:,1]*24+np.abs(P[:,0])*9)-.50-np.clip((P[:,2]-.10)*4,0,2)*(P[:,1]<1.42),-.1))
    b.mark('belly',lambda P:np.where((P[:,1]>.55)&(P[:,1]<1.33)&(np.abs(P[:,0])<.42),(P[:,2]-.135)-np.abs(P[:,0])*.42-np.clip(P[:,1]-1.18,0,1)*1.1,-.1))
    for nm,gr,c in MK:b.marks.append((nm,lambda P,L=[q for q in gr['p'] if q[0] in 'ce'],f=nm:(.012 if f!='moss' else .008)-np.min([b.prim(q,P) for q in L],0)))
    CM={nm:c for nm,_,c in MK}
    def paint(p,n,t):
        for nm in('moss','fist','foot'):
            if nm in t:return pc(CM[nm],p,n,.68,1.12)
        k=(1+.14*noise(p,7)) if stone or statue else (1-.18*(math.sin(math.atan2(p.x,p.z)*16+noise(p,5)*4)>.5)) if wood else (1-.12*(math.sin(p.y*70+math.sin(p.x*40)*2)>.4)) if straw else 1
        if 'crack' in t:return C(cr)*(1.0 if cr>0x909090 or master else .9),255
        if 'stripe' in t:return pc(o['stripe'],p,n,k=k)
        return pc(bel if 'belly' in t else col,p,n,.68,1.12,k=k)
    b.skin(6400)
    if not(stone or straw or statue or wood):spots(b,34,.075,lambda q,n_:q[1]>.95 and q[2]<.10,LT(col,.82),.016,.036,seed=len(name)+3)
    b.bake(paint);return b
# ------------------------------------------------------------------ crawlers: beetles, lice, crabs of a sort
def crawler(name,o,master):
    G=o.get;w,l,hg=G('w',.40),G('l',.55),G('h',.30);col=o['col'];dk=LT(col,.6);bel=G('bel') or LT(col,.5);lc=G('legCol',dk);hc=G('headCol',dk);Y=.34;jw=G('jaw',.30);who=name.split('_',1)[1];L=[];FR=l*.62
    for j,yw in enumerate((.72,.02,-.70)):d=(math.cos(yw),math.sin(yw));h_=(w*.62,Y-.02,l*(.42-.42*j));L.append((h_,(h_[0]+.24*d[0],Y+.17,h_[2]+.24*d[1]),(h_[0]+.42*d[0],.16,h_[2]+.42*d[1]),(h_[0]+.50*d[0],.010,h_[2]+.50*d[1])))
    B={'body':(None,(0,Y,0)),'abd':('body',(0,Y+.04,-.05*l)),'head':('body',(0,Y+.01,l*.62))}
    for x,s in((1,'L'),(-1,'R')):B['fang'+s]=('head',(x*w*.26,Y-.03,l*.62+.20));
    if G('wing'):
        for x,s in((1,'L'),(-1,'R')):B['w1'+s]=('abd',(x*w*.28,Y+hg*.95,.02*l))
    B.update(legbones(L));b=rig(name,B,blend=.03,kind='crawl',hit='pounce',beetle=1)
    b.group(.03).ell('body',(0,Y-.01,l*.18),(w*.80,hg*.52,l*.46),k=.05).ell('body',(0,Y+.02,l*.42),(w*.70,hg*.60,l*.24),k=.04);b.group(.012).ell('abd',(0,Y+.055,-l*.30),(w,hg,l*.80),k=.04).ell('abd',(0,Y-.05,-l*.34),(w*.84,hg*.48,l*.74),k=.04);AB=b.cur;b.group(.012).ell('head',(0,Y+.015,l*.62+.09),(w*.50,hg*.58,.155),k=.03).ell('head',(0,Y-.03,l*.62+.20),(w*.34,hg*.34,.075),k=.03);HDg=b.cur;leggy(b,L,(.050,.044,.030,.010),k=.02,kg=.03);LG=b.cur
    zf=l*.62+.20;b.group(.01).both(lambda x:b.chain('fang'+('L' if x>0 else 'R'),[(x*w*.26,Y-.03,zf),(x*(w*.44),Y-.035,zf+jw*.45),(x*w*.34,Y-.04,zf+jw*.85),(x*w*.10,Y-.045,zf+jw*1.02)],[.036,.034,.024,.005],.012));JW=b.cur;jc=G('jawCol',0xf0e6d0)
    q,gn=b.onskin((w*.40,Y+.085,l*.62+.14));ec=tuple(V3(*q)-V3(*gn)*.012);E=G('eye');b.piece('head',lambda m:[(eye(m,(x*ec[0],ec[1],ec[2]),.044,(x*.72,.32,.62),iris=E if E not in(None,0x16100e) else 0x1a1214,pup=.30 if E not in(None,0x16100e) else .7,rim=0x120c10,deep=.8)) for x in(1,-1)])
    MK=[('head',HDg,hc),('leg',LG,lc),('jaw',JW,jc)]
    if G('spike'):
        k=1.6 if G('spike')>1 else 1.0;sc=G('spikeCol',0xf0e6d0)
        def sp(m):
            for i in range(11):
                a=i*2.4;q=math.sqrt((i+.3)/11)*.80;y=hg*math.sqrt(max(0,1-q*q));p=V3(w*q*math.sin(a),Y+.055+y*.93,-l*.30+l*.80*q*math.cos(a));d=V3(q*math.sin(a)*.8,1,q*math.cos(a)*.6-.25).normalized();horn(m,[tuple(p),tuple(p+d*.10*k+V3(0,0,-.01)),tuple(p+d*.19*k+V3(0,.0,-.05))],.036,sc,LT(sc,1.12) if sc<0xd0d0d0 else 0xffffff,k=3)
        b.piece('abd',sp)
    if G('plates'):b.mark('plate',lambda P:np.where((P[:,2]<l*.26)&(P[:,1]>Y+.01),np.sin((P[:,2]+l*.30)/l*15.5+.4)-.55,-.1))
    if G('stripe'):b.mark('stripe',lambda P:np.where((P[:,2]<l*.30)&(P[:,1]>Y-.02),np.sin((P[:,2]+l*.30)/l*10.5-np.abs(P[:,0])/w*.9+.3)-.12,-.1))
    if G('glow'):b.mark('glow',lambda P:np.where(P[:,2]<-l*.40,-l*.80-P[:,2]+.03*np.sin(np.arctan2(P[:,0],P[:,1]-Y)*6),-.1))
    if G('seam') is not None or not(G('plates') or G('stripe')):b.mark('seam',lambda P:np.where((P[:,2]<l*.36)&(P[:,1]>Y+.03),.0115-np.abs(P[:,0]),-.1));b.mark('seam',lambda P:np.where((P[:,1]>Y+.03)&(P[:,2]>l*.10),.0115-np.abs(P[:,2]-l*(.36-.10*(P[:,0]/w)**2)),-.1))
    b.mark('belly',lambda P:Y-.045-P[:,1]-np.where((np.abs(P[:,0])>w*.80)|(P[:,2]>l*.62),9,0))
    if G('horn'):
        hn=G('hornCol',dk);b.piece('head',lambda m:(horn(m,[(0,Y+hg*.44,l*.62+.16),(0,Y+hg*.92,l*.62+.26),(0,Y+hg*1.55,l*.62+.24),(0,Y+hg*2.05,l*.62+.12)],.055,hn,LT(hn,1.7),ring=0,k=6),[horn(m,[(x*.004,Y+hg*1.92,l*.62+.15),(x*.050,Y+hg*2.25,l*.62+.18)],.026,hn,LT(hn,1.7),k=3) for x in(1,-1)],[horn(m,[(x*w*.32,Y+hg*.40,l*.62+.06),(x*w*.72,Y+hg*.95,l*.62+.10),(x*w*.78,Y+hg*1.45,l*.62+.24),(x*w*.50,Y+hg*1.70,l*.62+.36)],.040,hn,LT(hn,1.7),k=6) for x in(1,-1)] if G('horn')>1 else 0))
    if G('feeler'):b.piece('head',lambda m:[(T2(m,[(x*w*.22,Y+hg*.38,l*.62+.17),(x*w*.45,Y+hg*1.1,l*.62+.26),(x*w*.95,Y+hg*1.45,l*.62+.42),(x*w*1.35,Y+hg*1.05,l*.62+.60)],lambda u:.0125*(1.1-.75*u),4,zone=None,paint=lambda co,n,t:C(G('feeler'))*(.75+.4*(.5+.5*n.y)),seg=6),ball(m,.020,lambda co,n,t:C(G('feeler'))*(.85+.3*n.y),M=TR(x*w*1.35,Y+hg*1.05,l*.62+.60),seg=8,rows=5,zone=None)) for x in(1,-1)])
    if G('wing'):
        wc=G('wing');WP=lambda co,n,t:C(wc)*(.86+.2*abs(n.y))
        def wf(m,x):
            for a,LL,wd in((.55,1.55*l,.20*l),(.95,1.15*l,.17*l)):
                n=12;P=[(LL*(.5-.5*math.cos(math.pi*i/n)),wd*math.sin(math.pi*i/n)**.65*(.5+.6*i/n)) for i in range(n+1)];Q=P+[(u,-v*.7) for u,v in P[::-1][1:-1]];f=lambda u,v,dy=0:V3(x*(w*.28+u*math.sin(a)+v*math.cos(a)),Y+hg*.98+u*.16+dy,.02*l-u*math.cos(a)+v*math.sin(a));m.mesh([f(LL*.5,0)]+[f(u,v) for u,v in Q],[(0,1+i,1+(i+1)%len(Q)) for i in range(len(Q))],WP,angle=180,zone=None,ao=0);m.mesh([f(LL*.5,0,-.003)]+[f(u,v,-.003) for u,v in Q],[(0,1+(i+1)%len(Q),1+i) for i in range(len(Q))],WP,angle=180,zone=None,ao=0)
                [T2(m,[f(LL*.03,0,.003),f(LL*.5,wd*q*.6,.003),f(LL*.93,wd*q*.5,.003)],.0035,1,zone=None,paint=hexc(LT(wc,.62)),seg=4,ao=0) for q in(-.7,.1,.8)]
        sided(lambda x,s:b.piece('w1'+s,lambda m:wf(m,x)))
    if G('crown'):b.piece('head',lambda m:crownp(m,(0,Y+hg*.52,l*.62+.06),w*.34,G('crown'),tilt=.10))
    for nm,gr,c in MK:b.marks.append((nm,lambda P,La=[q for q in gr['p'] if q[0] in 'ce']:.010-np.min([b.prim(q,P) for q in La],0)))
    CM={nm:c for nm,_,c in MK};gl=who in('machine_b',)
    def paint(p,n,t):
        if 'jaw' in t:return pc(jc,p,n)
        if 'head' in t and p.z>l*.56:return pc(hc,p,n,.70,1.2)
        if 'leg' in t:return pc(lc,p,n,.68,1.15,k=1-.16*(abs(p.y-.20)<.035))
        for nm in('glow','seam','plate','stripe'):
            if nm in t:c={'glow':G('glow'),'seam':G('seam',LT(col,.45)),'plate':G('plates'),'stripe':G('stripe')}[nm];return (C(c)*(.9+.2*n.y),255) if nm=='glow' else pc(c,p,n)
        if 'belly' in t:return pc(bel,p,n,.6,1.0)
        s=sstep(.72,.96,n.y*.75+n.z*.35+.25*n.x);return C(col)*SHD(p,n,.66,1.14)+C(0xffffff)*.16*s,255
    b.skin(5400)
    if not(G('plates') or G('stripe')):spots(b,18,.10,lambda q,n_:q[1]>Y+.14 and q[2]<l*.2 and abs(q[0])>.05,LT(col,.78),.018,.034,seed=len(name)+1)
    b.bake(paint);return b
# ------------------------------------------------------------------ walkers: three long legs under one glass eye
def walker(name,o,master):
    G=o.get;col=o['col'];dk=LT(col,.6);band=G('band') or LT(col,1.3);lc=G('legCol',col);ln=G('lens',0xff5030);rv=G('rivet',0xf0e0b0);Y=1.50;old=name.endswith('empire_a');B={'body':(None,(0,Y,0)),'pod':('body',(0,Y,0))};LG=[]
    from f_foe import irn,rustp,cog,rivs
    IR=lambda h,s=.14:irn(h,s);SK=(lambda h:rustp(h,LT(h,.62),.16)) if old else (lambda h:IR(h));L=[]
    for i in range(3):a=math.pi+i*TAU/3;f=lambda q,y:(q*math.sin(a),y,q*math.cos(a));L.append((f(.30,Y-.10),f(.95,Y+.26),f(1.32,.0),a));B[f'l{i+1}L']=('body',f(.30,Y-.10));B[f'k{i+1}L']=(f'l{i+1}L',f(.95,Y+.26))
    b=rig(name,B,blend=.02,kind='pod');b.meta['legs']=[[f'l{i+1}L',f'k{i+1}L',list(P[2]),i/3] for i,P in enumerate(L)]
    def pod(m):
        df=lambda v,a:V3(v.x*(1+.05*max(0,math.cos(a))),v.y,v.z*(1+.10*max(0,math.cos(a))));m.lathe([(0,-.330),(.16,-.318),(.30,-.255),(.40,-.130),(.425,-.030)],26,SK(dk),deform=df,M=TR(0,Y,0),zone=None,angle=35);m.lathe([(.425,.030),(.415,.110),(.350,.220),(.220,.305),(.08,.338),(0,.340)],26,SK(col),deform=df,M=TR(0,Y,0),zone=None,angle=35);m.lathe([(.420,-.048),(.462,-.040),(.470,0),(.462,.040),(.420,.048)],30,IR(band,.2),deform=df,M=TR(0,Y,0),zone=None,angle=30,caps=False)
        rivs(m,[((.470*math.sin(a)*(1+.05*max(0,math.cos(a))),Y,.470*math.cos(a)*(1+.10*max(0,math.cos(a)))),(math.sin(a),0,math.cos(a))) for a in[TAU*i/18 for i in range(18)] if abs(((a+math.pi)%TAU)-math.pi)>.45],.017,rv);[T2(m,[(q*math.sin(a),Y+h_,q*math.cos(a)) for q,h_ in((.425,.045),(.408,.125),(.342,.232),(.215,.316))],.011,3,zone=None,paint=IR(band,.2),seg=6) for a in(.9,2.2,3.14,4.08,5.38)]
        # the eye: a barrel, a ring, a shutter, a lens
        M=TR(0,Y+.02,.40)@RX(math.pi/2);m.lathe([(.225,-.10),(.235,.020),(.228,.110),(.205,.130),(.185,.125),(.180,.060)],26,IR(dk),M=M,zone=None,angle=30);m.lathe([(.236,.060),(.256,.066),(.256,.096),(.236,.102)],26,IR(band,.25),M=M,zone=None,angle=30,caps=False);m.lathe([(.180*math.sin(a),.040+.100*math.cos(a)) for a in(1.55,1.2,.8,.4,0)],22,lambda co,n,t:lerp(C(ln),C(0xffffff),.30*sstep(.3,.95,n.y))*(.86+.25*(.5+.5*n.y)),M=M,zone=None,angle=70,ao=0);m.lathe([(.062*math.sin(a),.112+.030*math.cos(a)) for a in(1.55,.8,0)],16,lambda co,n,t:C(LT(ln,.35)),M=M,zone=None,angle=70,ao=0);ball(m,.030,hexc(0xffffff),M=TR(.070,Y+.095,.530),seg=9,rows=6,zone=None,ao=0)
        for i in range(8):a=TAU*i/8;m.box((.016,.050,.018),IR(LT(band,.7)),.004,segs=1,M=TR(.246*math.sin(a),Y+.02+.246*math.cos(a),.485)@RZ(-a),zone=None)
        [T2(m,[(x*.23,Y+.15,.35),(x*.30,Y+.24,.36),(x*.17,Y+.30,.47)],.020,3,zone=None,paint=IR(dk),seg=7) for x in(1,-1)];m.loft([[V3(x*q,Y+.205+.05*(1-abs(x))+dy,z) for x in[lerp(-1,1,i/8) for i in range(9)]] for q,dy,z in((.235,.0,.34),(.250,-.012,.56),(.235,-.030,.58),(.225,-.020,.34))],IR(band,.2),caps=False,closed=False,zone=None,angle=40)
        if G('stack'):
            for x,z,h_ in((-.17,-.16,.42),(-.03,-.24,.30)):m.lathe([(.062,0),(.070,.04),(.062,.05),(.056,h_*.72),(.074,h_*.76),(.080,h_),(.060,h_),(.052,h_*.80)],16,IR(LT(dk,.9)),M=TR(x,Y+.26,z)@RX(-.10),zone=None,angle=30);[ball(m,.040+.016*k,lambda co,n,t:C(G('stack'))*(.8+.3*n.y) if G('stack')>0x808080 else C(0xc8c8cc)*(.8+.2*n.y),M=TR(x+.012*k,Y+.26+h_+.045+.055*k,z-.04-.03*k),seg=9,rows=6,zone=None,ao=0) for k in range(2)]
        if G('dial'):
            for x in(1,-1):
                M2=TR(x*.300,Y+.150,.290)@RY(x*.78)@RX(math.pi/2-.35);m.lathe([(.088,-.03),(.094,.012),(.080,.022)],20,IR(band,.25),M=M2,zone=None,angle=30,caps=False);m.lathe([(.082,.012),(0,.014)],20,lambda co,n,t:C(0xf6f0de)*(.92+.08*n.y),M=M2,zone=None,ao=0)
                for i in range(8):a=TAU*i/8;m.box((.007,.003,.016),hexc(0x2a2018),.0005,segs=1,M=M2@RY(a)@TR(0,.016,.062),zone=None,ao=0)
                m.box((.009,.004,.056),hexc(0xb83a2e),.001,segs=1,M=M2@RY(x*2.2)@TR(0,.019,.026),zone=None,ao=0)
        if G('dome') is not None:m.lathe([(.225,-.02),(.240,.0),(.236,.060),(.190,.130),(.110,.172),(.030,.186),(0,.187)],22,SK(G('dome')),M=TR(0,Y+.245,-.02),zone=None,angle=35);m.lathe([(.020,.17),(.026,.22),(.044,.25),(.030,.285),(0,.300)],12,IR(band,.25),M=TR(0,Y+.250,-.02),zone=None,angle=40)
        if G('flag'):T2(m,[(.14,Y+.26,-.12),(.15,Y+.75,-.15),(.155,Y+1.22,-.17)],.016,3,zone=None,paint=IR(dk),seg=7);ball(m,.032,IR(0xd9a441,.3),M=TR(.155,Y+1.24,-.17),seg=9,rows=6,zone=None);P=[[V3(.155+.018*math.sin(u*6+k),Y+1.18-.30*k-(.05*u if k else .02*u),-.19-.46*u*(1-.22*(k==.5))) for k in(0,.5,1)] for u in[i/7 for i in range(8)]];m.loft([[a_ for a_ in q]+[a_+V3(-.006,0,0) for a_ in q[::-1]] for q in P],lambda co,n,t:C(G('flag'))*(.74+.35*(.5+.5*n.x)),zone=None,angle=60)
        if G('crown'):crownp(m,(0,Y+(.36 if G('dome') is None else .425),-.02),.235,G('crown'),n=8)
        if old:[ball(m,1,lambda co,n,t:lerp(C(0x4a7a34),C(0x7aa84a),.5+.5*n.y),M=TR(q*math.sin(a),Y+h_,q*math.cos(a))@Matrix.Diagonal((.080,.030,.070,1)),seg=9,rows=5,zone=None) for q,h_,a in((.30,.245,2.4),(.40,.120,4.4),(.18,.310,.8),(.41,.10,1.9))]
        m.lathe([(.10,-.36),(.14,-.33),(.16,-.30)],16,IR(dk),M=TR(0,Y,0),zone=None,angle=30);cog(m,TR(0,Y-.345,0)@RX(math.pi),.110,12,.026,IR(band,.25),zone=None)
    b.piece('pod',pod)
    for i,P in enumerate(L):
        S_,K,F,a=V3(*P[0]),V3(*P[1]),V3(*P[2]),P[3];sd=V3(math.cos(a),0,-math.sin(a))
        def up(m,S_=S_,K=K,sd=sd):
            ball(m,.110,IR(dk),M=Matrix.Translation(S_),seg=14,rows=9,zone=None);m.tube([S_,S_.lerp(K,.52)],lambda u:lerp(.082,.074,u),12,SK(lc),zone=None,angle=40);m.tube([S_.lerp(K,.50),S_.lerp(K,.56)],.092,12,IR(band,.2),zone=None,angle=30);m.tube([S_.lerp(K,.54),K],.050,10,IR(0xb8bcc2,.3),zone=None,angle=40);[m.tube([S_.lerp(K,.10)+sd*x*.085-V3(0,.05,0),K-sd*x*-.050-V3(0,.045,0)],.018,7,IR(dk),zone=None,angle=50) for x in(1,-1)]
        def lo(m,K=K,F=F,sd=sd,a=a):
            ball(m,.098,IR(dk),M=Matrix.Translation(K),seg=14,rows=9,zone=None);cog(m,Matrix.Translation(K+sd*.085)@V3(0,1,0).rotation_difference(sd).to_matrix().to_4x4(),.098,12,.024,IR(band,.25),zone=None);J=K.lerp(F,.60);m.tube([K,J],lambda u:lerp(.076,.058,u),12,SK(lc),zone=None,angle=40);m.tube([J-(F-K).normalized()*.03,J+(F-K).normalized()*.03],.076,12,IR(band,.2),zone=None,angle=30);m.tube([J,F+V3(0,.10,0)],lambda u:lerp(.044,.036,u),10,IR(0xb8bcc2,.3),zone=None,angle=40)
            ball(m,.056,IR(dk),M=Matrix.Translation(F+V3(0,.10,0)),seg=12,rows=7,zone=None);[m.tube([F+V3(0,.09,0),F+V3(.105*math.sin(a+q),.030,.105*math.cos(a+q)),F+V3(.150*math.sin(a+q),.022,.150*math.cos(a+q))],lambda u:.030*(1-.35*u),8,SK(lc),zone=None,angle=50) for q in(-.7,.7,math.pi)]
        b.piece(f'l{i+1}L',up);b.piece(f'k{i+1}L',lo)
    b.P=np.zeros((0,3),F32);b.N=b.P;b.T=np.zeros((0,3),int);b.tag=[];b.ao=lambda P,N,*k:np.ones(len(P));b.weights=lambda P,*k:(np.zeros(len(P),int),np.zeros(len(P),int),np.zeros(len(P)));b.bake(lambda *k:(1,255));return b
PLANS=dict(strider=strider,wyrm=wyrm,floater=floater,hulk=hulk,crawler=crawler,walker=walker)
def _reg():
    for z,(a,b_,m) in Z.items():
        for w,q in(('a',a),('b',b_)):globals()[f'b_{z}_{w}']=(lambda n=f'b_{z}_{w}',p=q[1],d=q[2]:PLANS[p](n,d,0))
        globals()[f'b_{z}_m']=(lambda n=f'b_{z}_m',p=m[0],d=m[1]:PLANS[p](n,d,1))
_reg();ALL=[f'b_{z}_{w}' for z in Z for w in 'abm']
