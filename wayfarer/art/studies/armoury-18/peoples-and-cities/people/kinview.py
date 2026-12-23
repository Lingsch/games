# kinview.py: a people's head and shoulders on the shared corners, as it will be coloured in the game
import sys;sys.path.insert(0,'/home/claude/hd/people')
from kinds import *
from look import shot,sheet
def split(V,N,F,k=1):
    for _ in range(k):
        E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);u,ix=np.unique(E,axis=0,return_inverse=True);ix=ix.ravel();n=len(V);m=len(F);mv=(V[u[:,0]]+V[u[:,1]])/2;mn=N[u[:,0]]+N[u[:,1]];mn/=np.maximum(np.linalg.norm(mn,axis=1),1e-6)[:,None];V=np.concatenate([V,mv]);N=np.concatenate([N,mn]);a,b,c=ix[:m]+n,ix[m:2*m]+n,ix[2*m:]+n;F=np.concatenate([np.stack([F[:,0],a,c],1),np.stack([a,F[:,1],b],1),np.stack([c,b,F[:,2]],1),np.stack([a,b,c],1)])
    return V.astype(np.float32),N.astype(np.float32),F.astype(np.int32)
def kinhead(k,fem=0,feats=None,styles=None,col={},sub=2,P={}):
    K=dict(KIN[k]);K.update(col);p={**K['P'],**(K['Q'] if fem else {}),**P};S=make(**p);l=K['M'] if fem else K['L'];c={q:np.array(K[q],np.float32) for q in ('skin','hair','acc','acc2','horn')};c['fix']=np.ones(3,np.float32);out=[];M=np.array([-1,1,1],np.float32);pt=dict(K.get('paint',{}))
    for i,(v,n,C,f,r,x) in enumerate(headparts(S,l)):
        if i==0:
            v2,n2,f2=split(v,n,f,sub);A=paint(S,v2,n2,**{**dict(blush=.45 if not fem else .6,lips=(.86,.62,.60) if not fem else (.88,.56,.56)),**pt});sk=np.tile(c['skin'],(len(v2),1))
            if K.get('mask'):
                m1,m2=K['mask'](S,v2,n2);sk=sk*(1-m1[:,None])+c['acc']*m1[:,None];sk=sk*(1-m2[:,None])+c['acc2']*m2[:,None]
            if 'nosec' in K: ty,tz,nw=S.nose;m=np.exp(-((np.abs(v2[:,0])/(.052*nw**.6))**4+((v2[:,1]-ty-.012)/.040)**4+((v2[:,2]-tz)/.055)**4));sk=sk*(1-m[:,None])+np.array(K['nosec'],np.float32)*m[:,None]
            A=(A*sk).astype(np.float32);out+=[(v2,n2,A,f2),(v2*M,n2*M,A,f2[:,::-1])];continue
        kk=c['skin'] if r=='skin' else c['hair']*.8 if r=='hair' else np.ones(3,np.float32);out+=[(v,n,(C*kk).astype(np.float32),f),(v*M,n*M,(C*kk).astype(np.float32),f[:,::-1])]
    for V,N,C,F in colour(eyes(S,iris=K.get('iris',.62),pupil=K.get('pupil',.30)),K['skin'],K['hair'],K['eye']): out.append((V,N,C,F))
    fl=feats if feats is not None else (K.get('feats2') if fem and 'feats2' in K else K['feats'])
    for f,a in fl:
        for V,N,C,F,r,j in f(S,**a): out.append((V,N,np.clip(C*c[r],0,1.2).astype(np.float32),F))
    st=styles if styles is not None else (K.get('styles2') if fem and 'styles2' in K else K.get('styles',()))
    for f,a in st or ():
        for V,N,C,F,z,j in f(S,**a): out.append((V,N,(C*c['hair']).astype(np.float32),F))
    return S,out
def pics(k,fem=0,yaws=(.42,),W=300,H=340,ctr=(0,.50,0),size=1.75,**a):
    S,o=kinhead(k,fem,**a);return [shot(o,y,.03,W,H,ctr=ctr,size=size,eye=4.5) for y in yaws]
if __name__=='__main__':
    from PIL import ImageDraw
    ks=sys.argv[2].split(',');ims=[]
    for k in ks:
        for fem in (0,1):
            q=pics(k,fem,(.42,-1.15) if len(sys.argv)<4 else tuple(float(v) for v in sys.argv[3].split(',')));ImageDraw.Draw(q[0]).text((6,4),k+(' f' if fem else ' m'),fill=(0,0,0));ims+=q
    print(sheet(ims,4 if len(ks)<5 else 8,sys.argv[1]))
