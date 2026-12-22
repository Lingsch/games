# packg.py: one squeezed file per small object for art/gear/g, and the list of names.  packg.py a.json b.json ...
import json,base64,struct,sys,os,glob,gzip,numpy as np
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0)
out='/home/claude/games/wayfarer/art/gear/g';os.makedirs(out,exist_ok=True);tot=tri=n=0
for f in sys.argv[1:]:
    for k,d in json.load(open(f)).items():
        b={q:base64.b64decode(d[q]) for q in 'pinzc'};nv=len(b['p'])//6;ni=len(b['i'])//2;h=json.dumps(dict(lo=d['lo'],sz=d['sz'],nv=nv,ni=ni),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
        P=D(np.frombuffer(b['p'],'<u2').reshape(nv,3)).astype('<i2').T.copy().view('u1').reshape(3,-1,2);I=D(np.frombuffer(b['i'],'<u2').reshape(-1,1)).astype('<i2').copy().view('u1').reshape(-1,2);N=D(np.frombuffer(b['n'],'u1').reshape(nv,3)).astype('u1').T;C=D(np.frombuffer(b['c'],'u1').reshape(nv,3)).astype('u1').T
        z=gzip.compress(b''.join([struct.pack('<I',len(h))+h,P[:,:,0].tobytes(),P[:,:,1].tobytes(),I[:,0].tobytes(),I[:,1].tobytes(),N.tobytes(),C.tobytes(),b['z']]),9,mtime=0);open(f'{out}/{k}.bin','wb').write(z);tot+=len(z);tri+=ni//3;n+=1
ids=sorted(os.path.basename(p)[:-4] for p in glob.glob(out+'/*.bin'))
open('/home/claude/games/wayfarer/js/goodslist.js','w').write('// Made by packg.py (art branch, art/studies/armoury-18): the small objects that have a model of their own in art/gear/g.\nexport const GOODS = new Set(`'+' '.join(ids)+'`.split(\' \'));\n')
print(n,'packed',tot//1024,'KB',tri,'tris;',len(ids),'in the list')
