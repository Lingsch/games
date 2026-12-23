# packcity.py [zones]: the fourteen buildings of each land (city/ZONE.json) into art/props/city_ZONE.bin, squeezed as packprops.py does
import json,base64,struct,gzip,os,sys,numpy as np
from surfcode import ways
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);out='/home/claude/games/wayfarer/art/props';Z=sys.argv[1:] or [f[:-5] for f in sorted(os.listdir('/home/claude/hd/city'))];S=0
for z in Z:
    T={};B=[];off=0;tri=0
    for k,d in json.load(open(f'/home/claude/hd/city/{z}.json')).items():
        b={q:base64.b64decode(d[q]) for q in 'pinzc'};nv=len(b['p'])//6;ix=np.frombuffer(b['i'],'<u2').astype(int);seen=np.full(nv,-1);o=[]
        assert nv<65536,(k,nv)
        for v in ix:
            if seen[v]<0:seen[v]=len(o);o.append(v)
        o=np.array(o);ix=seen[ix];nv=len(o);ni=len(ix);p=(np.round(np.frombuffer(b['p'],'<u2').reshape(-1,3)[o]/16.)*16).clip(0,65535);n=(np.round(np.frombuffer(b['n'],'i1').reshape(-1,3)[o]/4.)*4).clip(-127,127);c=(np.round(np.frombuffer(b['c'],'u1').reshape(-1,3)[o]/4.)*4).clip(0,255);zz=np.frombuffer(b['z'],'u1')[o];ks,wy=ways(np.frombuffer(b['p'],'<u2').reshape(-1,3)[o]/65535*np.array(d['sz'])+np.array(d['lo']),ix,np.frombuffer(base64.b64decode(d['k']),'u1')[o])
        h=json.dumps(dict(lo=d['lo'],sz=d['sz'],nv=nv,ni=ni,m=1),separators=(',',':')).encode();h+=b' '*(-len(h)%4);P=D(p).astype('<i2').T.copy().view('u1').reshape(3,-1,2);I=D(ix.reshape(-1,1)).astype('<i2').copy().view('u1').reshape(-1,2)
        r=b''.join([struct.pack('<I',len(h))+h,P[:,:,0].tobytes(),P[:,:,1].tobytes(),I[:,0].tobytes(),I[:,1].tobytes(),D(n).astype('u1').T.tobytes(),D(c).astype('u1').T.tobytes(),zz.tobytes(),ks.tobytes(),wy.tobytes()]);r+=b'\0'*(-len(r)%4);T[k]=[off,len(r)];off+=len(r);B.append(r);tri+=ni//3
    j=json.dumps(T,separators=(',',':')).encode();j+=b' '*(-len(j)%4);g=gzip.compress(struct.pack('<I',len(j))+j+b''.join(B),9,mtime=0);open(out+f'/city_{z}.bin','wb').write(g);S+=len(g);print(z,len(T),tri,'tris',len(g)//1024,'KB',end=' · ')
print('\nall',S//1024,'KB')
