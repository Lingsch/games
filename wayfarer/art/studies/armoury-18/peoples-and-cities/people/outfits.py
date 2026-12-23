# outfits.py: quick clothes for the style samples (the real wardrobe comes after the style is chosen)
from cloth import *
def part(T,*g):
    S=Soft();i1,i2=T.i1,T.i2;A=T.S;S.S=(A[:i1] if 't' in g else [])+(A[i1:i2] if 'l' in g else [])+([a for a in A[i2:]] if 'a' in g else []);return S
def noarm(T):
    # the trunk without the round of the shoulder
    S=part(T,'t');sx=T.J['armL'][0];S.S=[s for s in S.S if not (s[0]==0 and abs(s[4]-(sx+.002))<1e-3)];return S
def arms(T): S=part(T,'a');sx=T.J['armL'][0];S.S=[s for s in T.S[:T.i1] if s[0]==0 and abs(s[4]-(sx+.002))<1e-3]+S.S;return S
hexc=lambda h:np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],np.float32)
def shade(V,N,c,y0=None,y1=None,k=.18):
    # darker towards the hem and in the folds' undersides
    C=np.ones((len(V),3),np.float32)*c
    if y0 is not None: C*=(1-k*np.clip((y1-V[:,1])/(y1-y0),0,1))[:,None]
    return (C*(1-.10*np.clip(-N[:,1],0,1))[:,None]).astype(np.float32)
mx=lambda c,m,h,e=.004:(lambda t:c*(1-t)+hexc(h)[None]*t)(np.clip(m/e+.5,0,1)[:,None])      # another colour where m is positive, with a soft edge
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def boots(T,col,cuff,top=.33,off=.013):
    S=part(T,'l');out=[];lo,hi=(-.24,-.012,-.16),(.24,top+.05,.24);sole=lambda x,y,z:-y-.004
    f=lambda x,y,z:off+.006*sm(.12,.03,y)+.010*sm(top-.03,top,y)
    V,N,F=garment(S,f,[lambda x,y,z:y-top,sole],lo,hi);c=shade(V,N,hexc(col),.02,top,.25);c=np.where((V[:,1]<.022)[:,None],hexc(0x33241a)[None],c);c=np.where((V[:,1]>top-.045)[:,None],hexc(cuff)[None]*(.85+.15*np.clip(N[:,1:2],0,1)),c);out.append((V,N,c.astype(np.float32),F));return out
def belt(T,y,h,col,off,buckle=0xd9a441,tilt=0.):
    S=noarm(T);L=part(T,'l');S.S=S.S+L.S;V,N,F=garment(S,off,[lambda x,y_,z:y_-(y+h/2+tilt*z),lambda x,y_,z:(y-h/2+tilt*z)-y_],(-.30,y-h-.03,-.26),(.30,y+h+.03,.26),.0062);out=[(V,N,shade(V,N,hexc(col)),F)]
    if buckle:
        zf=V[np.abs(V[:,0])<.02][:,2].max();B=Soft();B.box((0,y,zf-.004),(h*.62,h*.62,.008),.004,r=.006);B.box((0,y,zf+.004),(h*.36,h*.36,.012),.004,op=1,r=.004);v,f=B.mesh((-.05,y-.05,zf-.03),(.05,y+.05,zf+.03),.0035);out.append((v,B.normals(v),shade(v,B.normals(v),hexc(buckle)),f))
    return out
def tunic(T,col,trim,hem,flare,shirt,off=.016,sleeve='long',neck=1.40,vneck=.05,slit=True):
    J=T.J;out=[];hx=J['legL'][0]
    # the shirt beneath, sleeves and collar
    A=arms(T);wr=J['handL'][1];el=J['foreL'][1];fold=lambda x,y,z:.0035*np.sin(y*150+np.abs(x)*40)*sm(el+.09,el+.0,y)*sm(el-.10,el-.02,y)+.0045*np.sin(y*120+z*30)*sm(wr+.12,wr+.05,y)
    V,N,F=garment(A,lambda x,y,z:.0125+.010*sm(wr+.13,wr+.06,y)-.008*sm(wr+.06,wr+.035,y),[lambda x,y,z:(wr+.030)-y,lambda x,y,z:J['armL'][0]-.055-np.abs(x)],(-.33,wr-.02,-.12),(.33,1.47,.12),.0065,folds=fold);out.append((V,N,shade(V,N,hexc(shirt),wr,1.4,.14),F))
    # the tunic itself
    B=noarm(T);E=Soft();y0=.985;E.chain([(0,1.06,.002),(0,.93,.0),(0,hem-.02,.0)],[.118,.150+.03*flare,.170+.055*flare],.05,sq=.82,ax=(0,0,1));fo=lambda x,y,z:(.0060+.006*flare)*np.sin(np.arctan2(x,z)*13)*sm(1.0,hem+.02,y)
    nk=lambda x,y,z:np.where(y>1.30,np.maximum(.078-np.sqrt(x*x*.92+(z+.018)**2),np.where(z>0,(y-1.335)*.5-np.abs(x)*.9+.004,-1)),-1);ar=lambda x,y,z:.050*k_-np.sqrt((np.abs(x)-J['armL'][0]-.010)**2*.55+(y-1.352)**2+z**2*.7);k_=1.
    B.S=B.S+part(T,'l').S[:2];V,N,F=garment(B,lambda x,y,z:off+.004*sm(1.0,1.3,y),[lambda x,y,z:hem-y,nk,lambda x,y,z:np.abs(x)-(J['armL'][0]+.004)],(-.32,hem-.03,-.25),(.32,1.47,.26),.0068,extra=E,folds=fo)
    c=shade(V,N,hexc(col),hem,1.35,.20);c=mx(c,hem+.026-V[:,1],trim);nn=nk(V[:,0],V[:,1],V[:,2]);c=mx(c,nn+.017,trim);out.append((V,N,c.astype(np.float32),F));return out
def trousers(T,col,top=1.0,bottom=.10,off=.013):
    S=part(T,'l','t');S.S=noarm(T).S+part(T,'l').S;f=lambda x,y,z:.0030*np.sin(y*110+x*60)*sm(.56,.50,y)*sm(.36,.44,y);V,N,F=garment(S,lambda x,y,z:off+.004*sm(.45,.7,y),[lambda x,y,z:y-top,lambda x,y,z:bottom-y],(-.26,bottom-.03,-.2),(.26,top+.03,.2),.0072,folds=f);return [(V,N,shade(V,N,hexc(col),bottom,top,.16),F)]
def dress(T,col,skirt,trim,chemise,apron=None,neck=1.375):
    J=T.J;out=[];A=arms(T);wr=J['handL'][1];el=J['foreL'][1]
    puff=lambda x,y,z:.012+.030*sm(1.40,1.34,y)*sm(el+.02,el+.14,y)+.004*np.sin(np.arctan2(z,np.abs(x)-J['armL'][0])*8)*sm(el+.03,el+.10,y)
    V,N,F=garment(A,puff,[lambda x,y,z:(el+.030)-y,lambda x,y,z:J['armL'][0]-.055-np.abs(x)],(-.33,el-.02,-.13),(.33,1.47,.13),.0065);out.append((V,N,shade(V,N,hexc(chemise),el,1.4,.12),F))
    B=noarm(T);V,N,F=garment(B,.009,[lambda x,y,z:1.10-y,lambda x,y,z:np.where(y>1.28,np.maximum(.098-np.sqrt(x*x*.80+(z+.018)**2),np.where(z>0,(y-1.345)*.9-np.abs(x)*.25+.012,-1)),-1),lambda x,y,z:np.abs(x)-(J['armL'][0]-.01)],(-.25,1.07,-.2),(.25,1.47,.24),.0065);out.append((V,N,shade(V,N,hexc(chemise)),F))
    V,N,F=garment(B,.0165,[lambda x,y,z:1.0-y,lambda x,y,z:y-(1.268+.075*sm(.05,.13,np.abs(x))+.05*(z<0)),lambda x,y,z:np.abs(x)-(J['armL'][0]-.018)],(-.25,.97,-.2),(.25,1.42,.24),.0062)
    c=shade(V,N,hexc(col),1.0,1.3,.12);lace=(np.abs(V[:,0])<.004+0*V[:,1])&(V[:,2]>0);x,y=V[:,0],V[:,1];cr=(np.abs(np.abs(x)-.026*np.abs(((y-1.02)/.045)%2-1))<.0045)&(np.abs(x)<.028)&(V[:,2]>0)&(y>1.03)&(y<1.262);c=np.where((np.abs(x)<.030)[:,None]&(V[:,2]>0)[:,None],hexc(chemise)[None]*.93,c);c=np.where(cr[:,None],hexc(trim)[None],c);c=mx(c,y-(1.268+.075*sm(.05,.13,np.abs(x))+.05*(V[:,2]<0)-.016),trim);out.append((V,N,c.astype(np.float32),F))
    E=Soft();hem=.085;E.chain([(0,1.045,.0),(0,.93,-.004),(0,.62,-.006),(0,hem-.03,-.006)],[.112,.172,.222,.262],.05,sq=.86,ax=(0,0,1));fo=lambda x,y,z:.0125*np.sin(np.arctan2(x,z)*11+.6*np.sin(y*6))*sm(1.0,.35,y)
    H=noarm(T);H.S=H.S+part(T,'l').S[:2];V,N,F=garment(H,.012,[lambda x,y,z:hem-y,lambda x,y,z:y-1.03],(-.34,hem-.03,-.32),(.34,1.07,.34),.0082,extra=E,folds=fo);c=shade(V,N,hexc(skirt),hem,1.0,.26);c=mx(c,hem+.030-V[:,1],trim);out.append((V,N,c.astype(np.float32),F))
    if apron:
        V,N,F=garment(H,.018,[lambda x,y,z:.33-y,lambda x,y,z:y-1.025,lambda x,y,z:-z+.02,lambda x,y,z:np.abs(x)-(.115+.10*(1.0-y))],(-.34,.30,-.02),(.34,1.06,.36),.0075,extra=SofO(E,.012),folds=fo);c=shade(V,N,hexc(apron),.33,1.0,.14);out.append((V,N,c,F))
    return out
def SofO(E,o):
    S=Soft();S.S=[list(s) for s in E.S]
    for s in S.S: s[10]+=o;s[11]+=o
    return S
def robe(T,col,trim,mantle,hem=.05):
    J=T.J;out=[];wr=J['handL'][1];A=arms(T);el=J['foreL'][1]
    wide=lambda x,y,z:.016+.052*sm(el+.10,wr+.03,y);fo=lambda x,y,z:.007*np.sin(np.arctan2(z,np.abs(x)-J['armL'][0])*6)*sm(el+.05,wr,y)
    V,N,F=garment(A,wide,[lambda x,y,z:(wr+.020)-y,lambda x,y,z:J['armL'][0]-.055-np.abs(x)],(-.38,wr-.02,-.19),(.38,1.47,.19),.0072,folds=fo);c=shade(V,N,hexc(col),wr,1.4,.18);c=mx(c,wr+.055-V[:,1],trim);out.append((V,N,c.astype(np.float32),F))
    E=Soft();E.chain([(0,1.10,.0),(0,.93,-.002),(0,.60,-.004),(0,hem-.03,-.004)],[.120,.160,.190,.225],.05,sq=.88,ax=(0,0,1));fo2=lambda x,y,z:.0100*np.sin(np.arctan2(x,z)*9+.5*np.sin(y*5))*sm(1.0,.30,y);H=noarm(T);H.S=H.S+part(T,'l').S[:2]
    V,N,F=garment(H,.016,[lambda x,y,z:hem-y,lambda x,y,z:y-1.43,lambda x,y,z:np.abs(x)-(J['armL'][0]+.004)],(-.32,hem-.03,-.30),(.32,1.46,.32),.0082,extra=E,folds=fo2);c=shade(V,N,hexc(col),hem,1.3,.24);c=mx(c,hem+.040-V[:,1],trim);c=mx(c,np.where((V[:,2]>0)&(V[:,1]<1.36),.020-np.abs(V[:,0]),-1),trim);out.append((V,N,c.astype(np.float32),F))
    M=body(**T.p);M=noarm(T);M.S=M.S+arms(T).S;V,N,F=garment(M,.026,[lambda x,y,z:1.235-y-.05*np.clip(1-np.abs(x)/.2,0,1)*(z>0),lambda x,y,z:np.where(y>1.38,.088-np.sqrt(x*x+(z+.018)**2),-1)],(-.32,1.12,-.22),(.32,1.48,.24),.0075);c=shade(V,N,hexc(mantle),1.2,1.42,.14);out.append((V,N,c,F));return out
OUT={'hero':lambda T:tunic(T,0x2f7d5b,0xd9a441,.70,.6,0xeee3c6)+trousers(T,0x6b5238,1.0,.10)+boots(T,0x5c3b23,0x7d5330,.36)+belt(T,1.015,.050,0x4b301b,.030),
 'marta':lambda T:dress(T,0x3f8f52,0x356e8f,0xd9b45a,0xf4ead2,0xf6efdc)+boots(T,0x5c3b23,0x5c3b23,.12,.010),
 'wenlock':lambda T:robe(T,0x4a5a8a,0xd9b45a,0x2f4f9a)+belt(T,1.035,.040,0x6a4a2a,.034,0xd9b45a)+boots(T,0x4b301b,0x4b301b,.12,.012)}
