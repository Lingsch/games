# masks3.py OUT: what can be painted on a face besides its drawn features: stubble, freckles, the lines of age, the roots of the hair; war paint and scars. Flat shapes with clean edges.
import sys,os,json,warnings;warnings.filterwarnings('ignore');sys.path.insert(0,'/home/claude/hd/people')
from races import *
from facepaint import R,uvof,noise,GF,lineof
from hair import hairline,C0 as HC0
from PIL import Image
from scipy.ndimage import distance_transform_edt as EDT
def spots(V):
    # which spot of a head every point of the picture shows (right half)
    u,v=uvof().T;X=u*R-.5;Y=(1-v)*R-.5;P=np.zeros((R,R,3),np.float32);ok=np.zeros((R,R),bool)
    for t in BF:
        x,y=X[t],Y[t];x0,x1,y0,y1=max(0,int(math.floor(x.min()))-1),min(R-1,int(math.ceil(x.max()))+1),max(0,int(math.floor(y.min()))-1),min(R-1,int(math.ceil(y.max()))+1);d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(d)<1e-9 or x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));b=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;c=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;a=1-b-c;m=(a>=-.02)&(b>=-.02)&(c>=-.02)
        if m.any(): w=np.stack([a[m],b[m],c[m]],-1);P[gy[m],gx[m]]=w@V[t];ok[gy[m],gx[m]]=True
    h=ok.copy();h[:,:R//2]=False;i=EDT(~h,return_distances=False,return_indices=True);return P[i[0],i[1]][:,R//2:].reshape(-1,3)
P=spots(BV);x,y,z=P.T;x=np.abs(x);EX,EY,MY=.150,.425,.180;NY,NZ,NW=S0.nose
half=lambda m:np.asarray(m,float).reshape(R,R//2);full=lambda m:np.concatenate([half(m)[:,::-1],half(m)],1);one=lambda f:np.concatenate([half(f(-x))[:,::-1],half(f(x))],1);both=lambda f:full(f(1))
E=lambda d,e=.0045:np.clip(np.asarray(d,float)/e+.5,0,1)       # an even ramp over the edge: the shader makes it sharp again
def seg(px,pts,w,taper=0.):
    d=np.full(len(y),9.);Q=np.stack([px,y],-1);n=len(pts)-1
    for i,(a,b) in enumerate(zip(pts[:-1],pts[1:])): a,b=np.array(a,float),np.array(b,float);h=np.clip(((Q-a)@(b-a))/((b-a)@(b-a)),0,1);t=(i+h)/n;d=np.minimum(d,np.linalg.norm(Q-a-h[:,None]*(b-a),axis=1)-w*(1-taper*np.abs(2*t-1)**2))
    return E(-d)*(z>.0)
def bake():
    out=[];g=lambda c,r:np.exp(-(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));jawl=.300-.62*np.clip(.20-z,0,.3)
    # stubble: one flat darker shape over jaw, chin and lip, clear of the mouth
    lip=(np.hypot(x/.105,(y-MY)/.036)<1);be=np.minimum.reduce([jawl-.02*np.sin(x*30)-y,z+.075,y+.02+.10*np.clip(.2-z,0,.3)]);be=np.minimum(be,.0+np.hypot((x-.0)/1.25,(y-.350)/1.)-.062*1.35);ck=np.where((x>.095)&(z>.05),(.245+.75*(x-.095))-y,1.);out.append(full(E(np.minimum(be,ck),.006)*(1-lip)))
    # freckles: clean dots over nose and cheeks
    fr=np.zeros((R,R));rr=np.random.default_rng(12);yy,xx=np.mgrid[0:R,0:R];q=P.reshape(R,R//2,3);A=np.concatenate([q[:,::-1]*np.array([-1,1,1]),q],1)
    pts=[];k=0
    while len(pts)<34 and k<4000:
        k+=1;a=rr.uniform(-.255,.255);v=rr.normal(.335,.030)-.16*abs(a)
        if np.hypot(abs(a)-EX,v-EY)<.098 or any(np.hypot(a-p[0],v-p[1])<.024 for p in pts) or v<.235: continue
        pts.append((a,v,rr.uniform(.0048,.0082)))
    for a,v,r in pts: fr=np.maximum(fr,E(r-np.hypot(A[...,0]-a,A[...,1]-v),.0036)*(A[...,2]>.05))
    out.append(fr)
    # the lines of age: brow, corners of the eyes, from nose to mouth, under the eyes
    L=[seg(x,[(.0,.690),(.060,.697),(.120,.688)],.0040,.8),seg(x,[(.0,.735),(.050,.741),(.100,.733)],.0036,.8),seg(x,[(.262,.470),(.300,.492)],.0036,.7),seg(x,[(.266,.436),(.306,.436)],.0036,.7),seg(x,[(.258,.402),(.294,.382)],.0036,.7),seg(x,[(.068,.312),(.100,.268),(.118,.215)],.0052,.8),seg(x,[(.095,.312),(.150,.298),(.205,.318)],.0038,.8),seg(x,[(.020,.578),(.016,.628)],.0034,.6)];out.append(full(np.maximum.reduce(L)))
    # the roots of the hair
    q=P-HC0;q=np.stack([x,P[:,1],P[:,2]],-1)-HC0;a=np.degrees(np.arctan2(q[:,0],q[:,2]));el=np.degrees(np.arcsin(np.clip(q[:,1]/np.linalg.norm(q,axis=1),-1,1)));hl=hairline(31.5,27,-6,7,-33);ln=np.array([hl(v) for v in np.linspace(0,180,181)]);out.append(full(E((el-np.interp(a,np.arange(181),ln))*.0075,.006)));return out
def marks_():
    D=[];ex,ey,my,ty=EX,EY,MY,NY;by=.585;fr=z>-.05;T=lambda n,k,m:D.append((n,k,m))
    T('Band','w',both(lambda s:E(.066-np.abs(y-ey-.004)+.006*np.sin(x*46))*(z>-.02)))
    T('Cheek stripes','w',both(lambda s:np.maximum.reduce([seg(x,[(.118,.300-.038*i),(.240,.334-.042*i)],.0115,.35) for i in range(3)])))
    T('Chin line','w',both(lambda s:E(.024-x)*(y<my-.030)*(y>-.06)*fr))
    T('Half face','w',one(lambda a:E(a+.008*np.sin(y*40))*(y<.90)*(z>-.12)*(y>.02)))
    T('Lines through the eyes','w',both(lambda s:E(.018-np.abs(x-ex))*(y>.14)*(y<.80)*fr))
    T('War mask','w',both(lambda s:np.minimum(E(ey+.112-y),E(y-.285+.10*np.clip(x-.05,0,1)))*(z>-.05)))
    T('Lower face','w',both(lambda s:E(.262-y+.05*np.cos(x*9)-.02)*(y>-.03)*(z>-.06)))
    T('Zigzag','w',both(lambda s:E(.0125-np.abs(y-.296-.026*(2*np.abs(((x/.075)%1)-.5)-.5)))*(x<.27)*fr))
    T('Crescent','w',one(lambda a:np.minimum(E(.056-np.hypot(a,y-.735)),E(np.hypot(a-.024,y-.748)-.050))*fr))
    T('Sunrise','w',both(lambda s:np.maximum(E(.032-np.hypot(x,y-.690)),np.maximum.reduce([seg(x,[(.048*math.sin(t),.690+.048*math.cos(t)),(.090*math.sin(t),.690+.090*math.cos(t))],.0085,.5) for t in (0,.52,1.04,1.55)]))*fr))
    T('Skull','w',both(lambda s:np.maximum.reduce([E(.122-np.hypot((x-ex)/1.05,(y-ey-.010)/1.0))*(z>.02),E(.030-np.hypot(x*1.25,(y-ty-.004)/1.3))*fr,E(.0075-np.abs(((x+.012)/.030)%1-.5)*.030)*(np.abs(y-my)<.036)*(x<.16)*fr])))
    T('Swirl','w',one(lambda a:E(.0075-np.abs(((np.hypot(a-.172,y-.285)-.0065*np.arctan2(y-.285,a-.172)/1.0)/.041)%1-.5)*.041)*(np.hypot(a-.172,y-.285)<.066)*fr))
    T('Dots','w',both(lambda s:np.maximum.reduce([E(r-np.hypot(x-a,y-b)) for a,b,r in ((.095,.296,.0110),(.130,.286,.0130),(.168,.290,.0140),(.206,.304,.0120),(.238,.328,.0100),(0,.672,.0130),(.038,.680,.0105),(.073,.690,.0090))])*fr))
    T('Arrows','w',both(lambda s:np.maximum.reduce([seg(x,[(.0,.650+.052*i),(.046,.690+.052*i)],.0095) for i in range(3)])*fr))
    T('Runes','w',one(lambda a:np.maximum.reduce([seg(a,[(.212+dx*.016,.215+.052*i+dy*.017) for dx,dy in p],.0058) for i,p in enumerate((((-1,-1),(-1,1),(1,0),(-1,-.2)),((0,-1),(0,1),(1,.3),(0,-.2)),((-1,1),(0,-1),(1,1))))])))
    T('Splash','w',one(lambda a:E(.080+.030*np.sin(np.arctan2(y-.42,a-.14)*5+1)+.016*np.sin(np.arctan2(y-.42,a-.14)*11)-np.hypot(a-.14,y-.42))*fr))
    T('Teardrop','w',one(lambda a:np.maximum(E(.013-np.hypot(a-ex,(y-.300)/1.1))*(z>.02),seg(a,[(ex,.306),(ex,.334)],.0060,.9))))
    T('Whiskers','w',both(lambda s:np.maximum.reduce([seg(x,[(.130,.250+.030*i),(.262,.236+.048*i)],.0065,.7) for i in range(3)])))
    jag=lambda p0,p1,k,n=7,sd=1:[tuple(np.array(p0)+(np.array(p1)-np.array(p0))*i/(n-1)+np.random.default_rng(sd+i).normal(0,k,2)*(0<i<n-1)) for i in range(n)]
    T('Scar through the eye','s',one(lambda a:seg(a,jag((ex+.045,.690),(ex-.030,.245),.0050),.0085,.75)));T('Scar on the cheek','s',one(lambda a:np.maximum(seg(a,jag((.100,.235),(.250,.330),.004,6,20),.0080,.75),np.maximum.reduce([seg(a,[(.128+.032*i,.2355+.0200*i),(.116+.032*i,.2685+.0200*i)],.0044) for i in range(4)]))))
    T('Scar across the nose','s',one(lambda a:seg(a,jag((-.120,.350),(.116,.300),.005,8,40),.0085,.75)));T('Three claws','s',one(lambda a:np.maximum.reduce([seg(a,jag((-.030-.045*i,.660-.02*i),(-.150-.040*i,.290-.01*i),.004,7,60+i),.0080,.8) for i in range(3)])))
    T('Scar on the lip','s',one(lambda a:seg(a,jag((.044,my+.070),(.026,my-.064),.003,5,80),.0070,.6)));T('Burn','s',one(lambda a:E((1-np.hypot((a-.225)/.095,(y-.40)/.21)+.16*np.sin(np.arctan2(y-.4,a-.225)*5)+.07*np.sin(y*60))*.08)*(z>.0)))
    T('Small scars','s',one(lambda a:np.maximum.reduce([seg(a,[(cx,cy),(cx+dx,cy+dy)],.0055,.6) for cx,cy,dx,dy in ((.10,.76,.05,.03),(-.12,.70,.04,-.04),(.22,.29,-.05,-.03),(-.20,.31,.03,.05),(-.05,.09,.05,.015),(.13,.22,.03,.04))])));return D
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out+'/war',exist_ok=True);im=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8));M=bake();o=Image.new('L',(R*4,R));[o.paste(im(m),(i*R,0)) for i,m in enumerate(M)];o.save(out+'/folk-paint.webp',quality=88,method=6);tot=os.path.getsize(out+'/folk-paint.webp');D=marks_();names=[]
    for f in os.listdir(out+'/war'): os.remove(out+'/war/'+f)
    for i,(n,t,m) in enumerate(D): im(m).save(f'{out}/war/{i}.webp',quality=86,method=6);names.append([n,t]);tot+=os.path.getsize(f'{out}/war/{i}.webp')
    json.dump(names,open('/home/claude/hd/people/w/war.json','w'));print(len(names),'marks',tot//1024,'KB');s=Image.new('L',(7*200,5*200));[s.paste(im(m).resize((198,198)),((i%7)*200,(i//7)*200)) for i,m in enumerate(M+[m for _,_,m in D])];s.save('/tmp/war.png')
