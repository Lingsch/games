# like psheet.py but with two tints: module:name:wall:roof
import json,base64,sys,subprocess
out,W,H,COL,opt=sys.argv[1:6];R={};L=[];o=json.loads(opt);cache={}
for q in sys.argv[6:]:
    nm,_,a=q.partition('@');mod,k,*t=nm.split(':');cache.setdefault(mod,json.load(open(f'/home/claude/hd/{mod}.json')));m=cache[mod][k];t=[int(x,16) for x in t] or [0xe0d4b8,0x944936];z=base64.b64decode(m['z']);c=bytearray(base64.b64decode(m['c']))
    for i,zz in enumerate(z):
        if zz>=252:continue
        tt=t[min(zz,len(t)-1)]
        for j in range(3):c[i*3+j]=min(255,round(c[i*3+j]/127.5*((tt>>(16-8*j))&255)))
    key=q.replace(':','_').replace('@','_at_');R[key]=dict(lo=m['lo'],sz=m['sz'],p=m['p'],i=m['i'],n=m['n'],z=base64.b64encode(b'\xff'*len(z)).decode(),c=base64.b64encode(bytes(c)).decode());L.append([key,{**dict(p=.22,a=.5),**o,**({'a':float(a)*3.14159/180} if a else {})}])
json.dump(R,open('/home/claude/hd/_b.json','w'));r=subprocess.run(['python3','sheet.py',out,'_b.json',json.dumps(L),W,H,COL],capture_output=True,text=True);print(len(L),'\n'.join(x for x in (r.stdout+r.stderr).split('\n') if 'ERR' in x or 'rror' in x)[:600])
