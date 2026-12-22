import sys,json; sys.path.insert(0,'.')
import importlib
mod,out=sys.argv[1],sys.argv[2]; names=sys.argv[3:]; q=importlib.import_module(mod)
D={}
for n in names:
    m=getattr(q,n)(); D[m.name]=m.pack()
json.dump(D,open(out,'w'))
