#!/bin/bash
# beasts.sh MODULE [names]: build soft bodies, each into beasts/NAME.json
cd /home/claude/hd; M=$1; shift; N="$@"; [ -z "$N" ] && N=$(grep -oP '^def \Kb_\w+(?=\(\):)' $M.py | tr '\n' ' ')
python3 - $M $N <<'P' 2>&1 | grep -v "^Info\|^Warning\|^$" | tail -${T:-60}
import sys,json,time,importlib;sys.path.insert(0,'/home/claude/hd');M=importlib.import_module(sys.argv[1])
import traceback
for n in sys.argv[2:]:
    t=time.time()
    try:b=getattr(M,n)();json.dump(b.pack(),open(f'/home/claude/hd/beasts/{n}.json','w'));print('  ',n,round(time.time()-t,1),'s')
    except Exception:print('FAILED',n);traceback.print_exc()
P
