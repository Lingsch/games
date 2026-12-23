# mannequin.py: the measure of the plain new body, in the terms of js/armfit.js, so that what was modelled on the old body can be laid on this one
import sys,json;sys.path.insert(0,'/home/claude/hd/people')
from outfits import *
BS,HU,HS=.845,.430,1.31       # body, head and hands in metres
CH=2.2
def ray(S,o,d,far=.6,step=.95,n=90,cap=None):
    # from outside inward: where the skin is, seen from the points o in the directions d
    o=np.asarray(o,np.float32);d=np.asarray(d,np.float32);t=np.full(len(o),far,np.float32) if cap is None else np.minimum(far,cap).astype(np.float32)
    for _ in range(n): D,_n=S.at(o+d*t[:,None],False);t-=np.clip(D,-.02,.06)*step;t=np.maximum(t,.0)
    return t
def tab(S,axis,th,rows,far=.6,mid=None):
    # axis(v) -> origin; rows of `th` directions
    R=[];a=np.arange(th)/th*2*np.pi;d=np.stack([np.sin(a),0*a,np.cos(a)],-1)
    for v in np.linspace(0,1,rows):
        o=np.tile(np.array(axis(v),np.float32),(th,1));cap=None
        if mid is not None: cap=np.where(np.sin(a)<-.02,(o[:,0]-mid)/np.maximum(-np.sin(a),1e-3),9.)
        R.append(ray(S,o,d,far,cap=cap))
    return [th,rows,np.round(np.array(R),5).ravel().tolist()]
def measure_new(kw=dict(sex=.35),hp={},hs=1.):
    T=body(**{**kw,'chunk':CH});J=T.J;at={};W=noarm(T);W2=noarm(T);A=arms(T);Lg=part(T,'l')
    for k,v in J.items():
        at[k]=[v[0],v[1],v[2]]
        if k[-1]=='L': at[k[:-1]+'R']=[-v[0],v[1],v[2]]
    py,hy=J['pelvis'][1],J['head'][1];y0=py-(hy-py)*.22;y1=hy;M=dict(at={k:[round(c*BS,5) for c in v] for k,v in at.items()},y0=y0*BS,y1=y1*BS)
    full=part(T,'t','l');sc=lambda t:[t[0],t[1],[round(x*BS,5) for x in t[2]]];M['trunk']=sc(tab(full,lambda v:(0,y0+(y1-y0)*v,0),48,30,.5));END=dict(arm='fore',fore='hand',leg='shin',shin='foot');M['limb']={}
    for a,b in END.items():
        S=A if a in('arm','fore') else Lg;p,q=J[a+'L'],J[b+'L'];t=sc(tab(S,lambda v:(p[0],p[1]+(q[1]-p[1])*v,p[2]),24,12,.3,mid=0. if a in('leg','shin') else None));M['limb'][a+'L']=t;R=np.array(t[2]).reshape(12,24);M['limb'][a+'R']=[24,12,R[:,(-np.arange(24))%24].ravel().tolist()]
    up=J['head'][1]*BS+.006;S=make(**hp);h=HU*hs;c=[0,up+h*.55,.016-.055*h];M['c']=[round(x,5) for x in c];M['top']=round(up+h*1.0,5)
    def sk(S,n=36,r=20):
        R=[];a=np.arange(n)/n*2*np.pi
        for v in np.linspace(0,1,r): e=math.pi*v;o=np.tile(np.array([0,.55,-.055],np.float32),(n,1));d=np.stack([np.sin(a)*math.sin(e),np.full(n,-math.cos(e)),np.cos(a)*math.sin(e)],-1);R.append(ray(S,o,d,1.1))
        return [n,r,np.round(np.array(R)*h,5).ravel().tolist()]
    M['skull']=sk(S);M['hat']=M['skull'];M['ev']=round(float(math.acos(max(-1,min(1,-(S.p['eyey']-.55)/math.hypot(.35,S.p['eyey']-.55))))/math.pi),4);M['eyes']=1;k=HS/BS*1.0
    b=np.array([-.05,-.22,-.06,.06,.06,.085]);Q=hand(0);v,f=Q.mesh((-.05,-.22,-.06),(.06,.058,.085),.005);v=v*HS;a=np.array(M['at']['handL']);lo,hi=v.min(0)+a,v.max(0)+a;M['box']=dict(handL=[*lo,*hi],handR=[-hi[0],lo[1],lo[2],-lo[0],hi[1],hi[2]])
    v,f=Lg.mesh((.0,-.01,-.2),(.27,.115,.26),.006);v=v*BS;lo,hi=v.min(0),v.max(0);lo[1]=0;M['box']['footL']=[*lo,*hi];M['box']['footR']=[-hi[0],lo[1],lo[2],-lo[0],hi[1],hi[2]];M['box']={k:[round(float(x),5) for x in q] for k,q in M['box'].items()}
    tr=np.array(M['trunk'][2]).reshape(30,48);lk=lambda th,v:float(tr[int(round(v*29)),int(round(th/(2*np.pi)*48))%48]);M['hipx']=(lk(math.pi/2,.2)+lk(-math.pi/2,.2))/2;M['hipz']=(lk(0,.2)+lk(math.pi,.2))/2
    mean=lambda t:float(np.mean(t[2]));M['size']=dict(trunk=mean(M['trunk']),arm=mean(M['limb']['armL']),leg=mean(M['limb']['legL']),head=mean(M['skull']),tall=hy*BS);return M,T,S,up
if __name__=='__main__':
    M,T,S,up=measure_new();json.dump(M,open('/home/claude/hd/people/fit/new.json','w'));print({k:M[k] for k in ('y0','y1','c','top','ev','hipx','hipz','size')},M['box'],M['at'])
