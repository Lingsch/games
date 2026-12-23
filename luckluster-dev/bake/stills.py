import sys; sys.path.insert(0,'/home/claude/llbake')
from bk import *
import re
s=open('/home/claude/llbake/st1.js').read(); al=list(dict.fromkeys(re.findall(r'ST\.([a-z0-9_]+) =',s)))
pre={'s1':'d_','s2':'b_','s3':'g_','s4':'v_','s5':'t_','s6':'a_'}
P={k:[i for i in al if i.startswith(p)] for k,p in pre.items()}; P['s0']='chest chesto brazier stair waystone egg tablet heart coin pile'.split()
for k in (sys.argv[1:] or P): print('==',k,len(P[k])); bake(['st1'],P[k],f'/home/claude/games/luckluster/art/{k}.bin',fn='bakeStills')
