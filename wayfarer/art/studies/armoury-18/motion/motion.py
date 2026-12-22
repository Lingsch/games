# motion.py: hand-set key poses -> the game's own clip format (clips.js): 24 frames a second, 15 bones x 3 turns, the rise of the hips, the wrist.
# A key names only what changes. Feet are given as places (forward, lift, toe pitch) and the knees are solved to reach them, so a
# planted foot stays planted. `soft` bones trail a little behind and swing past before they settle.
import math,json,sys
BONES=["pelvis","spine","head","armL","foreL","handL","armR","foreR","handR","legL","shinL","footL","legR","shinR","footR"]
PI=math.pi;L1,L2,HIP,ANK=.30,.27,.64,.07
CH=dict(g=3,d=2,el=1,sp=3,hd=3,pe=3,aL=3,fL=3,hL=3,aR=3,fR=3,hR=3,w=3,h=1,L=3,R=3,sL=1,sR=1)       # channels and how many numbers each has
REST=dict(g=(0,0,0),d=(0,0),el=(.35,),sp=(.02,0,0),hd=(0,0,0),pe=(0,0,0),aL=(-.05,0,.09),fL=(-.2,0,0),hL=(0,0,0),aR=(-.2,0,-.09),fR=(-.45,0,0),hR=(0,0,0),w=(PI*.46,0,0),h=(0,),L=(.0,0,0),R=(.0,0,0),sL=(.03,),sR=(-.03,))
EASE=dict(io=lambda t:t*t*(3-2*t),lin=lambda t:t,**{'in':lambda t:t**2.3,'out':lambda t:1-(1-t)**2.6,'snap':lambda t:1-(1-t)**4,'hang':lambda t:t**1.5*(2.5-1.5*t)})
def mul(A,B):return [[sum(A[i][k]*B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
def ap(A,v):return [sum(A[i][k]*v[k] for k in range(3)) for i in range(3)]
def tr(A):return [list(r) for r in zip(*A)]
def eul(x,y=0,z=0):            # three.js order XYZ
    a,b=math.cos(x),math.sin(x);c,d=math.cos(y),math.sin(y);e,f=math.cos(z),math.sin(z)
    return [[c*e,-c*f,d],[a*f+b*e*d,a*e-b*f*d,-b*c],[b*f-a*e*d,b*e+a*f*d,a*c]]
def toeul(M,near=(0,0,0)):
    y=math.asin(max(-1,min(1,M[0][2])))
    if abs(M[0][2])<.99999:x=math.atan2(-M[1][2],M[2][2]);z=math.atan2(-M[0][1],M[0][0])
    else:x=math.atan2(M[2][1],M[1][1]);z=0
    w=lambda a,n:a+2*PI*round((n-a)/(2*PI))
    A=(w(x,near[0]),w(y,near[1]),w(z,near[2]));B=(w(x+PI,near[0]),w(PI-y,near[1]),w(z+PI,near[2]))
    return min((A,B),key=lambda q:sum((q[i]-near[i])**2 for i in range(3)))
def norm(v):l=math.sqrt(sum(a*a for a in v)) or 1;return [a/l for a in v]
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def axang(u,t):
    c,s,k=math.cos(t),math.sin(t),1-math.cos(t);x,y,z=u
    return [[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]
def arc(a,b):
    a,b=norm(a),norm(b);c=cross(a,b);l=math.sqrt(dot(c,c));t=math.atan2(l,dot(a,b));return axang([q/l for q in c],t) if l>1e-6 else axang([1,0,0],0 if dot(a,b)>0 else PI)
SHR=(-.219,.36,0);UA,FA,GR=.25,.23,(0,-.035,.01)
def spineM(v):return mul(eul(*v['pe']),eul(*v['sp']))
def spineO(v):return [a+b for a,b in zip([0,HIP+v['h'][0],0],ap(eul(*v['pe']),[0,.1,0]))]
def fkR(v):      # where the right hand and its weapon are, for an ordinary pose
    S=spineM(v);O=spineO(v);A=mul(S,eul(*v['aR']));p=[a+b for a,b in zip(O,ap(S,SHR))];p=[a+b for a,b in zip(p,ap(A,[0,-UA,0]))];F=mul(A,eul(*v['fR']));H=mul(F,eul(*v['hR']));p=[a+b for a,b in zip(p,ap(F,[0,-FA,0]))];d=ap(mul(H,eul(*v['w'])),[0,1,0]);return p,d
def yp(d):return math.degrees(math.atan2(d[0],d[2])),math.degrees(math.asin(max(-1,min(1,d[1]))))
def solveR(v,near):      # arm and wrist from the hand's place and the weapon's aim
    S=spineM(v);O=spineO(v);Si=tr(S);t=[a-b for a,b in zip(ap(Si,[a-b for a,b in zip(v['g'],O)]),SHR)];D=math.sqrt(dot(t,t));Dm=min(max(D,.12),UA+FA-.006);t=[a*Dm/max(D,1e-6) for a in t]
    e=-(PI-math.acos(max(-1,min(1,(UA*UA+FA*FA-Dm*Dm)/(2*UA*FA)))));H0=[0,-UA-FA*math.cos(e),-FA*math.sin(e)];Q=arc(H0,t);u=norm(t)
    # the elbow points back and down, and out by el: never along the arm itself, or it would swing about
    pole=ap(Si,norm([-v['el'][0],-.5,-.85]));best=None
    for i in range(72):
        q=mul(axang(u,i*PI/36),Q);k=dot(ap(q,[0,-1,0]),pole)
        if best is None or k>best[0]:best=(k,q)
    Q=best[1];aR=toeul(Q,near[0]);y,p=math.radians(v['d'][0]),math.radians(v['d'][1]);d=[math.sin(y)*math.cos(p),math.sin(p),math.cos(y)*math.cos(p)]
    L=ap(tr(mul(mul(S,Q),eul(e))),d);z=-math.asin(max(-1,min(1,L[0])));x=math.atan2(L[2],L[1]);x+=2*PI*round((near[1][0]-x)/(2*PI));alt=(x+PI if x<near[1][0] else x-PI,PI-z if z>0 else -PI-z)
    w=(x,0,z) if abs(x-near[1][0])+abs(z-near[1][2])<=abs(alt[0]-near[1][0])+abs(alt[1]-near[1][2])+.8 else (alt[0],0,alt[1])
    return aR,(e,0,0),w
def leg(z,lift,pitch,h):
    dy=HIP+h-ANK-lift;D=min(math.hypot(dy,z),L1+L2-.002);D=max(D,.10);ph=math.atan2(z,dy);al=math.acos(max(-1,min(1,(L1*L1+D*D-L2*L2)/(2*L1*D))));K=math.acos(max(-1,min(1,(L1*L1+L2*L2-D*D)/(2*L1*L2))))
    a=-(ph+al);s=PI-K;return a,s,-(a+s)+pitch
def bake(name,keys,n,hit=None,start=None,soft=1.0,loop=False,wrist=True,stiff=None,aim=False):
    """keys: list of (frame, {channel: values}, ease into it)"""
    cur={k:tuple(v) for k,v in REST.items()};cur.update({k:tuple(v) if isinstance(v,(tuple,list)) else (v,) for k,v in (start or {}).items()});K=[]
    for fr,ch,*e in keys:
        nxt=dict(cur);nxt.update({k:tuple(v) if isinstance(v,(tuple,list)) else (v,) for k,v in ch.items()})
        for k in nxt:
            if len(nxt[k])<CH[k]:nxt[k]=tuple(nxt[k])+(0,)*(CH[k]-len(nxt[k]))
        K.append((fr,nxt,e[0] if e else 'io'));cur=nxt
    if aim:      # keys that give only angles are read back as a place and an aim, so the whole blow is drawn the same way
        said=[ch for _,ch,*_ in keys]
        for (fr,v,e),ch in zip(K,said):
            if 'g' not in ch and ('aR' in ch or v['g']==(0,0,0)):p,d=fkR(v);v['g']=tuple(p);v['d']=yp(d)
        for i in range(1,len(K)):      # turn the short way unless the key says otherwise (yaw may run past 180)
            pass
    SUB=4;N=(n-1)*SUB+1;T=[]
    for i in range(N):
        f=i/SUB;j=0
        while j<len(K)-1 and K[j+1][0]<=f:j+=1
        if j>=len(K)-1:v=dict(K[-1][1])
        else:
            a,b=K[j],K[j+1];u=EASE[b[2]]((f-a[0])/max(1e-6,b[0]-a[0]));v={k:tuple(a[1][k][q]+(b[1][k][q]-a[1][k][q])*u for q in range(CH[k])) for k in CH}
        T.append(v)
    # follow-through: a damped spring chases the drawn pose, quick for the arms, slower for head and hands
    if soft:
        W=dict(g=(70,.85),d=(58,.80),hd=(15,.62),fL=(24,.60),fR=(24,.62),hL=(18,.55),hR=(18,.55),aL=(34,.72),aR=(36,.74),w=(26,.66),sp=(46,.85));W.update(stiff or {});dt=1/24/SUB
        for ch,(om,ze) in W.items():
            if om is None:continue
            om=om/soft;x=list(T[0][ch]);vel=[0]*CH[ch];passes=2 if loop else 1
            for ps in range(passes):
                for i in range(N):
                    tg=T[i][ch] if ps==0 else S0[i]
                    pv=T[i-1][ch] if ps==0 and i else tg
                    if ps==0 and i:pv=S0[i-1]
                    for q in range(CH[ch]):
                        for z in range(10):
                            tz=pv[q]+(tg[q]-pv[q])*(z+1)/10;acc=om*om*(tz-x[q])-2*ze*om*vel[q];vel[q]+=acc*dt/10;x[q]+=vel[q]*dt/10
                    if ps==0:
                        if i==0:S0=[]
                        S0.append(tg)
                    if ps==passes-1:T[i]={**T[i],ch:tuple(x)}
            # end exactly on the last drawn pose, eased in over the last fifth
            if not loop:
                e=K[-1][1][ch];m=max(1,int(N*.22))
                for i in range(N-m,N):u=(i-(N-m)+1)/m;u=u*u*(3-2*u);T[i]={**T[i],ch:tuple(a+(b-a)*u for a,b in zip(T[i][ch],e))}
    if aim:
        near=(tuple(K[0][1]['aR']),tuple(K[0][1]['w']))
        for i in range(N):aR,fR,w=solveR(T[i],near);near=(aR,w);T[i]={**T[i],'aR':aR,'fR':fR,'w':w,'hR':(0,0,0)}
        # begin and end exactly where the resting pose is
        for ch in('aR','fR','w'):
            e=K[-1][1][ch];m=max(1,int(N*.25));ref=T[-1][ch];off=[e[q]+2*PI*round((ref[q]-e[q])/(2*PI)) for q in range(3)]
            for i in range(N-m,N):u=(i-(N-m)+1)/m;u=u*u*(3-2*u);T[i]={**T[i],ch:tuple(a+(b-a)*u for a,b in zip(T[i][ch],off))}
    F=[]
    for i in range(0,N,SUB):
        v=T[i];h=v['h'][0];o={'pelvis':v['pe'],'spine':v['sp'],'head':v['hd'],'armL':v['aL'],'foreL':v['fL'],'handL':v['hL'],'armR':v['aR'],'foreR':v['fR'],'handR':v['hR']}
        for s in 'LR':a,k,t=leg(*v[s],h);o['leg'+s]=(a,0,v['s'+s][0]);o['shin'+s]=(k,0,0);o['foot'+s]=(t,0,-v['s'+s][0]*.6)
        for b in BONES:F+= [int(round(q*100)) for q in o[b]]
        F.append(int(round(h*100)))
        if wrist:F+=[int(round(q*100)) for q in v['w']]
    return name,dict(s=0,a=[round(hit)] if hit is not None else [0],n=n,w=1 if wrist else 0,f=F)
def report(clip,at):      # where the weapon points at a frame, for checking a blow meets what is in front
    n,c=clip;st=49 if c['w'] else 46;f=c['f'][at*st:(at+1)*st];g=lambda i:tuple(q/100 for q in f[i*3:i*3+3]);v=dict(pe=g(0),sp=g(1),aR=g(6),fR=g(7),hR=g(8),h=(f[45]/100,),w=tuple(q/100 for q in f[46:49]) if c['w'] else (0,0,0));p,d=fkR(v);y,q=yp(d);return f'{n} f{at}: hand ({p[0]:+.2f},{p[1]:.2f},{p[2]:+.2f}) points {y:+.0f} deg left, {q:+.0f} up'
def save(clips,path,head,var):
    d=dict(clips);open(path,'w').write(head+'export const '+var+' = '+json.dumps(d,separators=(',',':'))+';\n');print(len(d),'clips',sum(len(json.dumps(c)) for c in d.values())//1024,'KB ->',path)
