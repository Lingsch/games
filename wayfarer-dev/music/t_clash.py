import sys, importlib.util, numpy as np
sys.path.insert(0, '/home/claude/music')
spec = importlib.util.spec_from_file_location('pc', sys.argv[1]); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
P = mod.P
PERC = {'bodhran', 'taiko', 'cymbal', 'timpani', 'shaker', 'clap', 'stomp', 'wind', 'waves', 'rainstick', 'gong', 'frame', 'block'}
notes = []
for name, p in P.parts.items():
    if p['inst'] in PERC: continue
    for n in p['notes']:
        if n.get('grace') or n['dur'] <= 0: continue
        notes.append((n['b'], n['b'] + n['dur'], int(round(n['p'])), name))
step = 0.25; end = max(e for _, e, _, _ in notes); issues = {}
for i in range(int(end / step)):
    t = i * step + 0.01
    on = [(p, nm, b, e) for b, e, p, nm in notes if b <= t < e]
    for a in range(len(on)):
        for c in range(a + 1, len(on)):
            pa, na, ba, ea = on[a]; pc, nc, bc, ec = on[c]
            iv = abs(pa - pc) % 12
            if iv in (1, 11) and min(ea, ec) - max(ba, bc) >= 0.5:
                bar = int(t // P.bpb) + 1
                issues.setdefault((bar, na, nc), set()).add((pa, pc))
for k in sorted(issues): print('bar', k[0], k[1], 'vs', k[2], sorted(issues[k])[:3])
print(len(issues), 'clashes')
