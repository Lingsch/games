# Fourfold dev: bakes every hero look into fourfold/art/hero.  python3 bakeheroes.py [limit]   resumes where it stopped
import sys, time, json, os; sys.path.insert(0, '/home/claude/ff')
from labkit import Lab
OUT = '/home/claude/games/fourfold/art/hero'; os.makedirs(OUT, exist_ok=True); JS = OUT + '/heroes.json'; meta = json.load(open(JS)) if os.path.exists(JS) else {}
def lab():
    L = Lab(url='http://127.0.0.1:8765/fourfold-dev/bake.html'); L.pg.wait_for_function('window.bakeReady', timeout=60000); return L
L = lab(); N = L.ev('LOOKS'); jobs = [(c, b, k, -1, 0) for k in range(N) for c in range(4) for b in range(4)] + [(c, b, k, a, s) for k in range(N) for c in range(4) for b in range(4) for a in range(4) for s in (0, 1)]
name = lambda c, b, k, a, s: f"{'frmh'[c]}{b}{'' if a < 0 else a}{'' if a < 0 else 'ab'[s]}{k}"; part, parts = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 1); jobs = [j for i, j in enumerate(jobs) if i % parts == part and name(*j) not in meta]; lim = int(sys.argv[1]) if len(sys.argv) > 1 else 10**9; bad = []; t0 = time.time(); mine = {}
for i, j in enumerate(jobs[:lim]):
    if i and i % 40 == 0: L.close(); L = lab()
    n = name(*j)
    try: r = L.ev('([c,b,k,a,s])=>bakeHero(c,b,k,a,s)', list(j))
    except Exception as e: bad.append((n, str(e)[:160])); L.close(); L = lab(); continue
    L.save(r['c'], f'{OUT}/{n}.webp'); L.save(r['n'], f'{OUT}/{n}_n.webp'); mine[n] = r['info']; json.dump(mine, open(OUT + f'/part{part}.json', 'w'), separators=(',', ':'))
    if i % 40 == 0: print(i, n, r['info'], round(time.time() - t0), 's', flush=True)
print('done', len(jobs), 'bad', bad, round(time.time() - t0), 's'); L.close()
