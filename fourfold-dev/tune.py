# Fourfold dev: evens up the signature abilities themselves. python3 tune.py rate.txt [least steps off] : reads the "signatures" lines rate.mjs prints, and moves the numbers and waits in the tree files part of the way.
import re, sys, glob
txt = open(sys.argv[1]).read(); least = float(sys.argv[2]) if len(sys.argv) > 2 else .7; off = {}
for m in re.finditer(r'(?m)^\s*signatures (.*)$', txt):
    for q in m.group(1).split(', '):
        a = re.match(r"(.*) (-?[\d.]+)$", q.strip())
        if a: off[a.group(1)] = float(a.group(2))
OPS = 'hit nova zone burst cone line multi rain trap roll chain heal shield hot burn bleed blight sum'.split()
def num(v): s = ('%.2f' % v if v < 1 else '%.1f' % v).rstrip('0').rstrip('.'); return s[1:] if s.startswith('0.') else s
n = 0
for p in glob.glob('/home/claude/games/fourfold/js/tree/*.js'):
    L = open(p).read().split('\n')
    for k, l in enumerate(L):
        if not l.startswith('>> '): continue
        name, g, code = [x.strip() for x in l[3:].split('|')]; v = off.get(name)
        if v is None or abs(v) < least: continue
        f = max(.62, min(1.6, 1.17 ** (-v * .75))); parts = code.split(';'); a = parts[0]; hit = []
        def sub(m):
            x = float(m.group(2)); op = m.group(1)
            if op == 'sum': return m.group(0)
            hit.append(op); return op + num(x * f ** .7)
        a2 = re.sub(r'(?<![a-z+-])(' + '|'.join(OPS) + r')((?:\d+)?\.?\d+)(?![\d%])', sub, a)
        cd = re.match(r'act([\d.]+)', a2)
        if cd: c = float(cd.group(1)); c2 = max(3, round(c * f ** (-.45 if hit else -.9))); a2 = re.sub(r'^act[\d.]+', 'act%d' % c2, a2)
        if a2 != a: parts[0] = a2; new = '; '.join(x.strip() for x in parts); L[k] = f'>> {name} | {g} | {new}'; n += 1; print(f'{v:+.1f} {name}: {code}  ->  {new}') if abs(v) > 2.4 else None
    open(p, 'w').write('\n'.join(L))
print(n, 'signatures moved')
