# Fourfold dev: rename skills by their old names (every name in the tree is different).  python3 rename2.py < pairs.txt   with lines "Old = New"
import re, sys, glob
F = {p: open(p).read() for p in glob.glob('/home/claude/games/fourfold/js/tree/*.js')}; miss = []; n = 0
for l in sys.stdin.read().split('\n'):
    if '=' not in l: continue
    a, b = [x.strip() for x in l.split('=', 1)]; hit = 0
    for p, s in F.items():
        t = re.sub(r'(?m)(^(?:>>|>|-) |[|,] )' + re.escape(a) + r'(?= \||:)', lambda m: m.group(1) + b, s)
        if t != s: F[p] = t; hit += 1
    n += hit > 0
    if not hit: miss.append(a)
for p, s in F.items(): open(p, 'w').write(s)
print(n, 'renamed; not found:', miss)
