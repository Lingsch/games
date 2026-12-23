# masks.py OUT: the coats of the peoples (three grey pictures each), the grain of their skins, and war paint, make-up and scars
import sys,os;sys.path.insert(0,'/home/claude/hd/people')
import warnings;warnings.filterwarnings('ignore')
from kinds import *
import facepaint as FP
from facepaint import R,uvof,AZ,Y0,Y1,ZC,noise,surface
from PIL import Image
from scipy.ndimage import gaussian_filter as GF
def posmap(V,N):
    # which spot of this head every point of the picture shows (the right half; the left is its mirror)
    uv=uvof(BV);P=np.zeros((R,R,3),np.float32);M=np.zeros((R,R,3),np.float32);ok=np.zeros((R,R),bool);X=uv[:,0]*R-.5;Y=(1-uv[:,1])*R-.5
    for t in BF:
        x,y=X[t],Y[t]
        if x.max()-x.min()>R*.4: continue
        x0,x1,y0,y1=max(0,int(math.floor(x.min()))-1),min(R-1,int(math.ceil(x.max()))+1),max(0,int(math.floor(y.min()))-1),min(R-1,int(math.ceil(y.max()))+1);d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(d)<1e-9 or x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));b=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;c=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;a=1-b-c;e=.35/max(1.,abs(d)**.5);m=(a>=-e)&(b>=-e)&(c>=-e)
        if not m.any(): continue
        w=np.stack([a[m],b[m],c[m]],-1);iy,ix=gy[m],gx[m];P[iy,ix]=w@V[t];M[iy,ix]=w@N[t];ok[iy,ix]=True
    # fill what no triangle reached from the nearest that one did
    from scipy.ndimage import distance_transform_edt as EDT
    h=ok.copy();h[:,:R//2]=False;i=EDT(~h,return_distances=False,return_indices=True);P=P[i[0],i[1]];M=M[i[0],i[1]];return P[:,R//2:],M[:,R//2:]
def coat(k):
    K=KIN[k];S=make(**K['P']);v,n,*_=headparts(S,K['L'])[0];P,M=posmap(v,n);H,W=P.shape[:2];q=P.reshape(-1,3);m=M.reshape(-1,3);m/=np.maximum(np.linalg.norm(m,axis=1),1e-6)[:,None];out=[]
    f=K['mask'];r=f(S,q,m);l=f(S,q*np.array([-1,1,1]),m*np.array([-1,1,1]))
    for i in (0,1): a=np.clip(r[i],0,1).reshape(H,W);b=np.clip(l[i],0,1).reshape(H,W);out.append(GF(np.concatenate([b[:,::-1],a],1),.6))
    if K.get('nosec'): ty,tz,nw=S.nose;a=np.exp(-((np.abs(q[:,0])/(.052*nw**.6))**4+((q[:,1]-ty-.012)/.040)**4+((q[:,2]-tz)/.055)**4)).reshape(H,W);out.append(np.concatenate([a[:,::-1],a],1))
    else: out.append(np.zeros((R,R)))
    return out
def soften(m):
    k=np.clip(1-np.minimum(np.arange(R),R-1-np.arange(R))/(R*.075),0,1)[None,:]**.8;b=GF(m,(16,0));return m*(1-k)+b*k
ORDER_=list(KIN);G2=256;from scipy.spatial import cKDTree
def tnoise(seed,s): r=np.random.default_rng(seed).normal(size=(G2,G2));g=GF(r,s,mode='wrap');return g/g.std()
def scallop(nx,ny,point=0.,rib=0.):
    y,x=np.mgrid[0:G2,0:G2]/G2;out=np.zeros((G2,G2));best=np.full((G2,G2),-1.)
    for row in range(-1,ny+2):
        for c in range(-1,nx+2):
            cx=(c+.5*(row%2))/nx;cy=row/ny;dx=(x-cx)*nx;dy=(y-cy)*ny;w=np.clip(1-(np.abs(dx)/.56)**2,0,1)**.5;L=1.15*w**(1+point*.8);ins=(dy>-.25)&(dy<L)&(np.abs(dx)<.56);t=np.clip(dy/np.maximum(L,1e-3),0,1);v=.62+.42*t-.34*np.clip((t-.86)/.14,0,1)-.10*(np.abs(dx)/.56)**2+rib*np.exp(-(dx/.05)**2)*.12+.05*math.sin(c*7.1+row*3.3);out=np.where(ins,v,out)
    return np.where(out<=0,.64,out)
def grains():
    y,x=np.mgrid[0:G2,0:G2]/G2;o={}
    f=.55*tnoise(1,(5.5,.85))+.35*tnoise(2,(3.,.6))+.30*tnoise(3,(10,5));o['fur']=.80+.115*f
    o['scale']=scallop(9,11);o['feather']=scallop(7,8,point=1.,rib=1.)
    r=np.random.default_rng(5);p=r.random((34,2));p=np.concatenate([p+np.array([a,b]) for a in (-1,0,1) for b in (-1,0,1)]);K=cKDTree(p);d,_=K.query(np.stack([y.ravel()+.012*tnoise(6,6).ravel(),x.ravel()+.012*tnoise(7,6).ravel()],-1),k=2);e=(d[:,1]-d[:,0]).reshape(G2,G2);o['stone']=np.clip(.84+.06*tnoise(8,9)+.05*tnoise(9,1.2)-.34*np.exp(-(e/.010)**2)+.05*np.clip(1-e/.03,0,1),0,1)
    b=.6*tnoise(10,(22,2.2))+.45*tnoise(11,(12,1.1));o['bark']=np.clip(.76+.16*b-.20*np.clip(np.abs(b)<.10,0,1),0,1)
    o['fuzz']=.84+.075*tnoise(12,(2.2,1.0))+.05*tnoise(13,8);o['skin']=.90+.030*tnoise(14,1.4)+.030*tnoise(15,7);o['metal']=.88+.035*tnoise(16,(.7,14))+.03*tnoise(17,10);return {k:np.clip(v,0,1) for k,v in o.items()}
# ---------- war paint, make-up, scars ----------
def marksheet():
    P,N,A,Y=surface(S0);x,y,z=P.T;S=S0;ex,ey,ez,er=S.eye;mw,my,mz,lp=S.mouth;ty,tz,nw=S.nose;by=S.browy;al=S.al;E=lambda m,e=.010:np.clip(m/e+.5,0,1);rr=np.random.default_rng(3)
    def both(f): r=f(1);return np.concatenate([r.reshape(R,R//2)[:,::-1],r.reshape(R,R//2)],1)
    def one(f): r=f(x),f(-x);return np.concatenate([r[1].reshape(R,R//2)[:,::-1],r[0].reshape(R,R//2)],1)      # f takes the true place across the face
    ro=lambda sd=9,s=(3,3):(.82+.18*np.clip(noise(sd,s)*.8+.5,0,1));q=np.stack([x-ex,y-ey,z-ez],-1);r_=np.linalg.norm(q,axis=1);az=np.arctan2(q[:,0],q[:,2]);el=np.arctan2(q[:,1],np.hypot(q[:,0],q[:,2]));u,l=up_lo(al,np.clip(az,al[4],al[5]));fr=z>-.05
    def seg(px,pts,w):
        d=np.full(len(y),9.);Q=np.stack([px,y],-1)
        for a,b in zip(pts[:-1],pts[1:]): a,b=np.array(a),np.array(b);h=np.clip(((Q-a)@(b-a))/((b-a)@(b-a)),0,1);d=np.minimum(d,np.linalg.norm(Q-a-h[:,None]*(b-a),axis=1)-(0))
        return np.clip(1.25-(d/w)**2,0,1)*(z>.0)
    D=[]
    D.append(('Band','w',both(lambda s:E(.070-np.abs(y-ey-.004)+.010*np.sin(x*40),.014)*(z>-.02))*ro()))
    D.append(('Cheek stripes','w',both(lambda s:np.maximum.reduce([seg(x,[(.115,.318-.036*i),(.235,.350-.040*i)],.0105) for i in range(3)]))*ro(4)))
    D.append(('Chin line','w',both(lambda s:E(.026-x,.008)*(y<my-.030)*(y>-.06)*fr)*ro(5)))
    D.append(('Half face','w',one(lambda a:E(a+.006*np.sin(y*60),.012)*(y<.90)*(z>-.12)*(y>.02))*ro(6)))
    D.append(('Lines through the eyes','w',both(lambda s:E(.017-np.abs(x-ex),.007)*(y>.14)*(y<.80)*fr)*ro(7)))
    D.append(('War mask','w',both(lambda s:np.clip(E(ey+.065-y-.35*np.clip(.05-x,0,1)*0,.014)*E(y-.255+.10*np.clip(x-.05,0,1),.014),0,1)*(z>-.05))*ro(8)))
    D.append(('Lower face','w',both(lambda s:E(.262-y+.05*np.cos(x*9)-.02,.016)*(y>-.03)*(z>-.06))*ro(9)))
    D.append(('Zigzag','w',both(lambda s:E(.0125-np.abs(y-.372-.030*(2*np.abs(((x/.075)%1)-.5)-.5)),.006)*(x<.27)*fr)))
    D.append(('Crescent','w',one(lambda a:E(.050-np.hypot(a,y-.735),.006)*E(np.hypot(a-.022,y-.748)-.045,.006)*fr)))
    D.append(('Sunrise','w',both(lambda s:np.maximum(E(.030-np.hypot(x,y-.690),.006),np.maximum.reduce([seg(x,[(.045*math.sin(t),.690+.045*math.cos(t)),(.085*math.sin(t),.690+.085*math.cos(t))],.0075) for t in (0,.52,1.04,1.55)]))*fr)))
    D.append(('Skull','w',both(lambda s:np.clip(np.maximum.reduce([E(.118-np.hypot((x-ex)/1.05,(y-ey-.010)/1.0),.02),E(.030-np.hypot(x*1.25,(y-ty-.004)/1.3),.01)*fr,E(.0075-np.abs(((x+.012)/.030)%1-.5)*.030,.004)*(np.abs(y-my)<.036)*(x<.16)*fr,E(.006-np.abs(y-my),.004)*(x<.17)*fr]),0,1))*ro(10)))
    D.append(('Swirl','w',one(lambda a:np.clip(1.3-(np.abs(((np.hypot(a-.165,y-.300)-.0065*np.arctan2(y-.300,a-.165)/1.0)/.041)%1-.5)*.041/.0068)**2,0,1)*(np.hypot(a-.165,y-.300)<.070)*fr)))
    D.append(('Dots','w',both(lambda s:np.maximum.reduce([E(r-np.hypot(x-a,y-b),.006) for a,b,r in ((.090,.300,.0100),(.125,.292,.0120),(.162,.298,.0130),(.198,.314,.0110),(.228,.338,.0090),(0,.672,.0120),(.036,.680,.0095),(.070,.690,.0080))])*fr)))
    D.append(('Arrows','w',both(lambda s:np.maximum.reduce([seg(x,[(.0,.650+.052*i),(.046,.690+.052*i)],.0088) for i in range(3)])*fr)))
    D.append(('Runes','w',one(lambda a:np.maximum.reduce([seg(a,[(.205+dx*.016,.250+.052*i+dy*.017) for dx,dy in p],.0052) for i,p in enumerate((((-1,-1),(-1,1),(1,0),(-1,-.2)),((0,-1),(0,1),(1,.3),(0,-.2)),((-1,1),(0,-1),(1,1)),((-1,-1),(1,1),(1,-1),(-1,1))))]))))
    D.append(('Splash','w',one(lambda a:E(.075+.030*np.sin(np.arctan2(y-.42,a-.14)*5+1)+.016*np.sin(np.arctan2(y-.42,a-.14)*11)-np.hypot(a-.14,y-.42),.012)*fr)*ro(11)))
    # make-up
    D.append(('Eye shadow','m',both(lambda s:np.clip(1-np.abs(el-u-.13)/.17,0,1)**.8*ss(-.75,-.40,az)*ss(1.15,.80,az)*(r_<er+.06)*(z>.05))))
    D.append(('Winged liner','m',both(lambda s:np.maximum(np.clip(1.3-(np.abs(el-u-.030)/.040)**2,0,1)*ss(-.72,-.30,az)*(az<.90),seg(x,[(ex+.090,ey+.022),(ex+.130,ey+.060)],.0085))*(r_<er+.09)*(z>.0))))
    D.append(('Rouge','m',both(lambda s:np.exp(-(((x-.158)/.050)**2+((y-.335)/.040)**2)**1.5)*fr)))
    D.append(('Smoky eyes','m',both(lambda s:np.clip(1-np.maximum(np.abs(el-(u+l)/2)-(u-l)/2,0)/.26,0,1)**1.2*ss(-.90,-.55,az)*ss(1.25,.90,az)*(r_<er+.07)*(z>.05))))
    # scars and burns: laid on in the colour of old wounds
    J=lambda a,pts,w:seg(a,pts,w)*(1);jag=lambda p0,p1,k,n=7,sd=1:[tuple(np.array(p0)+(np.array(p1)-np.array(p0))*i/(n-1)+np.random.default_rng(sd+i).normal(0,k,2)*(0<i<n-1)) for i in range(n)]
    D.append(('Scar through the eye','s',one(lambda a:J(a,jag((ex+.045,.665),(ex-.030,.255),.0055),.0068))));D.append(('Scar on the cheek','s',one(lambda a:np.maximum(J(a,jag((.090,.250),(.235,.345),.004,6,20),.0066),np.maximum.reduce([J(a,[(.115+.030*i,.2535+.0200*i),(.105+.030*i,.2835+.0200*i)],.0036) for i in range(4)])))))
    D.append(('Scar across the nose','s',one(lambda a:J(a,jag((-.115,.415),(.110,.352),.005,8,40),.0070))));D.append(('Three claws','s',one(lambda a:np.maximum.reduce([J(a,jag((-.030-.045*i,.640-.02*i),(-.150-.040*i,.300-.01*i),.004,7,60+i),.0068) for i in range(3)]))))
    D.append(('Scar on the lip','s',one(lambda a:J(a,jag((.040,my+.065),(.024,my-.060),.003,5,80),.0060))));D.append(('Burn','s',one(lambda a:np.clip(1.1*np.exp(-(((a-.21)/.095)**2+((y-.40)/.20)**2)**1.6)*(z>-.2),0,1))*np.clip(.62+.30*noise(31,3.2)+.16*noise(32,1.2),0,1)))
    D.append(('Many small scars','s',one(lambda a:np.maximum.reduce([J(a,[(cx,cy),(cx+dx,cy+dy)],.0048) for cx,cy,dx,dy in ((.10,.74,.05,.03),(-.12,.69,.04,-.04),(.20,.30,-.05,-.03),(-.19,.34,.03,.05),(-.05,.11,.05,.015),(.13,.22,.03,.04))]))))
    return D
if __name__=='__main__':
    from scipy.spatial import cKDTree
    out=sys.argv[1];os.makedirs(out+'/war',exist_ok=True);im=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
    M=FP.bake();o=Image.new('L',(R*4,R*2))
    for i,m in enumerate(M): o.paste(im(soften(m)),((i%4)*R,(i//4)*R))
    o.save(out+'/folk-paint.webp',quality=84,method=6);tot=os.path.getsize(out+'/folk-paint.webp')
    for k in ORDER_:
        if KIN[k].get('mask'):
            c=coat(k);o=Image.new('L',(R*3,R));[o.paste(im(soften(m)),(i*R,0)) for i,m in enumerate(c)];o.save(f'{out}/coat-{k}.webp',quality=84,method=6);tot+=os.path.getsize(f'{out}/coat-{k}.webp')
    g=grains();o=Image.new('L',(G2*4,G2*2));[o.paste(im(v),((i%4)*G2,(i//4)*G2)) for i,v in enumerate(g.values())];o.save(out+'/grain.webp',quality=88,method=6);print('grain',list(g))
    D=marksheet();names=[]
    for i,(nme,t,m) in enumerate(D): im(soften(m)).save(f'{out}/war/{i}.webp',quality=82,method=6);names.append([nme,t]);tot+=os.path.getsize(f'{out}/war/{i}.webp')
    import json;json.dump(names,open('/home/claude/hd/people/w/war.json','w'));print(len(names),'marks; all',tot//1024,'KB')
    s=Image.new('L',(7*180,4*180));[s.paste(im(m).resize((178,178)),((i%7)*180,(i//7)*180)) for i,(_,_,m) in enumerate(D)];s.save('/tmp/war.png');s=Image.new('L',(8*230,4*230))
    q=[(k,m) for k in ORDER_ if KIN[k].get('mask') for m in coat(k)[:2]];[s.paste(im(m).resize((228,228)),((i%8)*230,(i//8)*230)) for i,(_,m) in enumerate(q[:32])];s.save('/tmp/coats.png')
