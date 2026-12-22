import sys,json; sys.path.insert(0,'/home/claude/hd')
import importlib
mod,out=sys.argv[1],sys.argv[2]; names=sys.argv[3:]; q=importlib.import_module(mod)
D={}
import traceback
for n in names:
    try:
        m=getattr(q,n)(); D[m.name]=m.pack()
        if getattr(m,'dye',None):D[m.name]['dye']=[[a,b] for a,b in m.dye]
    except Exception as e: print('FAILED',n,repr(e),traceback.format_exc().strip().split('\n')[-4][:200])
json.dump(D,open(out,'w'))
