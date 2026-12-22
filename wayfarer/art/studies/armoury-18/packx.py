# packx.py: one small file per model for art/gear/x, and the list of names the game knows.  packx.py a.json b.json ...
import json,base64,struct,sys,os,glob
out='/home/claude/games/wayfarer/art/gear/x';os.makedirs(out,exist_ok=True);tot=0;tri=0;n=0
for f in sys.argv[1:]:
    for k,d in json.load(open(f)).items():
        b={q:base64.b64decode(d[q]) for q in 'pinzc'};h=json.dumps({k:[d['lo'],d['sz'],len(b['p'])//6,len(b['i'])//2,0]},separators=(',',':')).encode();h+=b' '*(-len(h)%4)
        blob=b['p']+b['i']+b['n']+b['c']+b['z'];open(f'{out}/{k}.bin','wb').write(struct.pack('<I',len(h))+h+blob);tot+=len(blob);tri+=len(b['i'])//6;n+=1
ids=sorted(os.path.basename(p)[:-4] for p in glob.glob(out+'/*.bin'))
open('/home/claude/games/wayfarer/js/gearlist.js','w').write('// Made by packx.py (art branch, art/studies/armoury-18): the models that live in files of their own, fetched the first time one is seen.\nexport const GEARX = new Set(`'+' '.join(ids)+'`.split(\' \'));\n')
print(n,'packed',tot//1024,'KB',tri,'tris;',len(ids),'in the list')
