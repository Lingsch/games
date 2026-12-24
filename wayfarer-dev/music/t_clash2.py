import sys; sys.path.insert(0,'/home/claude/music/pieces'); sys.path.insert(0,'/home/claude/music')
import importlib
mod=importlib.import_module(sys.argv[1]); PERC={'bodhran','taiko','cymbal','timpani','shaker','clap','stomp','wind','waves','rainstick','gong','frame','block','anvil','rumble','tom','logdrum','bell','shipbell'}
for k in sys.argv[2:] or list(mod.ALL):
    P=mod.ALL[k](); notes=[]
    for name,p in P.parts.items():
        if p['inst'] in PERC: continue
        for n in p['notes']:
            if n.get('grace') or n['dur']<=0: continue
            notes.append((n['b'],n['b']+n['dur'],int(round(n['p'])),name))
    end=max(e for _,e,_,_ in notes); issues={}
    for i in range(int(end/.25)):
        t=i*.25+.01; on=[(p,nm,b,e) for b,e,p,nm in notes if b<=t<e]
        for a in range(len(on)):
            for c in range(a+1,len(on)):
                pa,na,ba,ea=on[a]; pc,nc,bc,ec=on[c]
                if abs(pa-pc)%12 in (1,11) and min(ea,ec)-max(ba,bc)>=.75: issues.setdefault((int(t//P.bpb)+1,na,nc),set()).add((pa,pc))
    print('##',k,len(issues),'clashes'); [print('   bar',q[0],q[1],'vs',q[2],sorted(issues[q])[:3]) for q in sorted(issues)[:14]]
