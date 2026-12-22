# packs.py: one file per suit piece for art/armor, and the list of names.  packs.py a.json b.json ...
import json,base64,struct,sys,os,glob,gzip,numpy as np
def squeeze(d):          # each column as differences, low bytes apart from high ones, then gzip: about a third of the size
    n=struct.unpack('<I',d[:4])[0];h=json.loads(d[4:4+n]);o=4+n;nv,ni=h['nv'],h['ni'];D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0)
    p=np.frombuffer(d,'<u2',nv*3,o).reshape(nv,3);i=np.frombuffer(d,'<u2',ni,o+nv*6);r=d[o+nv*6+ni*2:];q=np.frombuffer(r,'u1',nv*12).copy()
    nn=q[:nv*3].reshape(nv,3);c=q[nv*3:nv*6].reshape(nv,3);z=q[nv*6:nv*7];g=q[nv*7:].reshape(nv,5);P=D(p).astype('<i2').T.copy().view('u1').reshape(3,-1,2);I=D(i.reshape(-1,1)).astype('<i2').copy().view('u1').reshape(-1,2)
    return gzip.compress(b''.join([d[:4+n],P[:,:,0].tobytes(),P[:,:,1].tobytes(),I[:,0].tobytes(),I[:,1].tobytes(),D(nn).astype('u1').T.tobytes(),D(c).astype('u1').T.tobytes(),z.tobytes(),D(g).astype('u1').T.tobytes()]),9,mtime=0)
out='/home/claude/games/wayfarer/art/armor';os.makedirs(out,exist_ok=True);tot=tri=n=0
for f in sys.argv[1:]:
    for k,d in json.load(open(f)).items():
        b={q:base64.b64decode(d[q]) for q in 'pinzcg'};h=dict(lo=d['lo'],sz=d['sz'],nv=len(b['p'])//6,ni=len(b['i'])//2,hide=d.get('hide',[]),neck=d.get('neck',0),nl=d.get('nl',len(b['i'])//2),tinted=1 if any(z<255 for z in b['z']) else 0)
        for q in('over','sh','sl','tr'):
            if d.get(q):h[q]=d[q]
        if d.get('dye'):h['dye']=d['dye']
        h=json.dumps(h,separators=(',',':')).encode();h+=b' '*(-len(h)%4);blob=b['p']+b['i']+b['n']+b['c']+b['z']+b['g'];open(f'{out}/{k}.bin','wb').write(squeeze(struct.pack('<I',len(h))+h+blob));tot+=len(blob);tri+=len(b['i'])//6;n+=1
ids=sorted(os.path.basename(p)[:-4] for p in glob.glob(out+'/*.bin'))
open('/home/claude/games/wayfarer/js/suitlist.js','w').write('// Made by packs.py (art branch, art/studies/armoury-18): every piece of armour and clothing with a model of its own.\nexport const SUITS = new Set(`'+' '.join(ids)+'`.split(\' \'));\n')
print(n,'packed',tot//1024,'KB',tri,'tris;',len(ids),'in the list')
