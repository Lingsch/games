# bsheet.py OUT.png W H COLS OPTS name[:tint,tint,tint,tint][@angle] ...: soft bodies with their colours on
import json,base64,sys,subprocess
out,W,H,COL,opt=sys.argv[1:6];R={};L=[];o=json.loads(opt)
TN=json.load(open('/home/claude/hd/btints.json'))
for q in sys.argv[6:]:
    nm,_,a=q.partition('@');k,_,t=nm.partition(':');m=json.load(open(f'/home/claude/hd/beasts/{k}.json'));t=[int(x,16) for x in t.split(',')] if t else TN.get(k,[0xffffff]*4);z=base64.b64decode(m['z']);c=bytearray(base64.b64decode(m['c']))
    for i,zz in enumerate(z):
        if zz==255 or zz>=len(t):continue
        for a_ in range(3):c[i*3+a_]=min(255,round(c[i*3+a_]/127.5*((t[zz]>>(16-8*a_))&255)))
    key=q.replace(':','_').replace(',','_').replace('@','_at_');R[key]=dict(lo=m['lo'],sz=m['sz'],p=m['p'],i=m['i'],n=m['n'],z=base64.b64encode(b'\xff'*len(z)).decode(),c=base64.b64encode(bytes(c)).decode());L.append([key,{**dict(p=.12,a=.6),**o,**(dict(a=float(a)) if a else {})}])
json.dump(R,open('/home/claude/hd/_b.json','w'));r=subprocess.run(['python3','sheet.py',out,'_b.json',json.dumps(L),W,H,COL],capture_output=True,text=True);print(len(L),'\n'.join(x for x in (r.stdout+r.stderr).split('\n') if 'ERR' in x or 'Error' in x)[:600])
