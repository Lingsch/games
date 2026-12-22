# Fourfold dev: rename skills by their place in the tree.  python3 rename.py f00123 "New Name" ...
import re, sys
def rename(pairs):
    by = {}
    for i, n in pairs: by.setdefault(i[0] + i[1], []).append((i[2:], n))
    for f, l in by.items():
        p = f'/home/claude/games/fourfold/js/tree/{f}.js'; L = open(p).read().split('\n'); a = b = c = -1; pos = {}
        for k, raw in enumerate(L):
            if raw.startswith('>>'): b += 1; c = -1; pos[f'{a}{b}'] = k
            elif raw.startswith('>'): a += 1; b = -1; pos[f'{a}'] = k
            elif raw.startswith('- '): c += 1; pos[f'{a}{b}{c}'] = k
        for path, n in l:
            if len(path) == 4:
                k = pos[path[:3]]; parts = L[k].rsplit('|', 1); q = parts[1].split(','); d = int(path[3]); q[d] = ' ' + n + ':' + q[d].rsplit(':', 1)[1]; L[k] = parts[0] + '|' + ','.join(q)
            else:
                k = pos[path]; m = re.match(r'^(>>|>|-) ', L[k]); r = L[k][m.end():].split('|', 1); L[k] = m.group(0) + n + ' |' + r[1]
        open(p, 'w').write('\n'.join(L))
if __name__ == '__main__': a = sys.argv[1:]; rename(list(zip(a[::2], a[1::2])))
