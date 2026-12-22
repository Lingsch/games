#!/bin/bash
# runi.sh MODULE [names...]: build every item function of a module (names are item ids); with names, only those are remade
cd /home/claude/hd; M=$1; shift; N="$@"; A="$N"; [ -z "$N" ] && N=$(grep -oP '^def \K(p_|k_|i_|m_|o_|g_|gem_|r_|j_|x_|b_|l_|hf_|arrow_|tome_|scroll_|t_|bedroll|gold|bonecoin|lockpick|wicklamp|f_waterskin|z_)\w*(?=\(\):)' $M.py | tr '\n' ' ')
python3 build.py $M /tmp/_$M.json $N 2>&1 | grep "${G:-FAILED\|Error\|rror:\|line }" | tail -${T:-12}
python3 - "$M" "$A" <<'P'
import json,sys,os,base64
M,A=sys.argv[1:3];n=json.load(open(f'/tmp/_{M}.json'));o=json.load(open(f'{M}.json')) if A and os.path.exists(f'{M}.json') else {}
o.update(n);json.dump(o,open(f'{M}.json','w'));print(len(n),'built,',len(o),'in all,',sum(len(base64.b64decode(v['i']))//6 for v in n.values()),'tris')
P
