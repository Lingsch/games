# Fourfold dev: give a finished build another ending.  python3 recap.py f03333 root ...   (no ending: just show the line)
import sys
def run(pairs):
    for i, key in pairs:
        p = f'/home/claude/games/fourfold/js/tree/{i[:2]}.js'; L = open(p).read().split('\n'); a = b = c = -1
        for k, raw in enumerate(L):
            if raw.startswith('>>'): b += 1; c = -1
            elif raw.startswith('>'): a += 1; b = -1
            elif raw.startswith('- '):
                c += 1
                if f'{a}{b}{c}' == i[2:5]:
                    if key: parts = L[k].rsplit('|', 1); q = parts[1].split(','); d = int(i[5]); q[d] = q[d].rsplit(':', 1)[0] + ':' + key; L[k] = parts[0] + '|' + ','.join(q)
                    print(i, L[k])
        open(p, 'w').write('\n'.join(L))
if __name__ == '__main__': a = sys.argv[1:]; run([(x, None) for x in a] if '-s' in a[:1] or all(len(x) == 6 and x[1].isdigit() for x in a) else list(zip(a[::2], a[1::2])))
