#!/usr/bin/env python3
# preload.py [ROOT]: writes the list of all scripts that main.js needs into index.html, so that a phone fetches them all at once and not one layer after the other
import re,os,sys,collections
W=(sys.argv[1] if len(sys.argv)>1 else '/home/claude/games')+'/wayfarer/'; R=W+'js/'
def deps(f):
    s=open(R+f,encoding='utf8').read(); return re.findall(r"(?:^|\n)\s*(?:import|export)\s[^;]*?from\s*'\./([\w.\-]+\.js)'",s)+re.findall(r"(?:^|\n|;)\s*import\s*'\./([\w.\-]+\.js)'",s)
D=['main.js']; seen=set(D); q=collections.deque(D)
while q:
    for d in deps(q.popleft()):
        if d not in seen and os.path.exists(R+d): seen.add(d); D.append(d); q.append(d)
A='<!-- all scripts at once (made by preload.py) -->'; Z='<!-- end of scripts -->'
block=A+'\n'+''.join(f'<link rel="modulepreload" href="{u}">' for u in ['../vendor/three.module.min.js']+['js/'+d for d in D])+'\n'+Z
p=W+'index.html'; s=open(p,encoding='utf8').read(); s=re.sub(re.escape(A)+'.*?'+re.escape(Z)+'\n?','',s,flags=re.S)
i=s.index('<link rel="manifest"'); s=s[:i]+block+'\n'+s[i:]; open(p,'w',encoding='utf8').write(s); print(len(D),'scripts')
