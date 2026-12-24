# why.py TAG_NAME (r173A_t126_south): the failed steps of a test, with the step before each and what it printed
import json,re,sys,os
n=sys.argv[1]; f='/tmp/'+n+'.txt'; name=n.split('_',1)[1]; tx=open(f).read()
i=tx.find('--- failed expects'); print(tx[i:tx.find('--- other console')][:700])
t=json.load(open('/home/claude/wftest/'+name+'.json')); s=t if isinstance(t,list) else t.get('steps',t)
seen=set()
for m in re.finditer(r'step (\d+) (EXPECT|threw)',tx):
    k=int(m.group(1))
    for i in range(max(0,k-1),k+1):
        if i in seen: continue
        seen.add(i); print(i,json.dumps(s[i])[:int(sys.argv[2]) if len(sys.argv)>2 else 900])
    for l in tx.split('\n'):
        if l.startswith('step %d js'%(k-1)): print('   =>',l[:900])
