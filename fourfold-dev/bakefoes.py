# Fourfold dev: bakes every enemy into fourfold/art/foe (colour + facing sheets) and writes foes.json.  python3 bakefoes.py [kind ...]
import sys, time, json, os; sys.path.insert(0, '/home/claude/ff')
from labkit import Lab
OUT = '/home/claude/games/fourfold/art/foe'; os.makedirs(OUT, exist_ok=True); JS = OUT + '/foes.json'; meta = json.load(open(JS)) if os.path.exists(JS) else {}
def lab():
    L = Lab(url='http://127.0.0.1:8765/fourfold-dev/bake.html'); L.pg.wait_for_function('window.bakeReady', timeout=60000); return L
L = lab(); ks = sys.argv[1:] or [k for k in L.ev('Object.keys(FOES)') if k not in meta]; bad = []; t0 = time.time()
for i, k in enumerate(ks):
    if i and i % 30 == 0: L.close(); L = lab()
    try: r = L.ev('k=>bakeMob(k)', k)
    except Exception as e: bad.append((k, str(e)[:160])); L.close(); L = lab(); continue
    L.save(r['c'], f'{OUT}/{k}.webp'); L.save(r['n'], f'{OUT}/{k}_n.webp'); meta[k] = r['info']; json.dump(meta, open(JS, 'w'), separators=(',', ':'))
    if i % 20 == 0: print(i, k, round(time.time() - t0), 's', flush=True)
print('done', len(ks), 'bad', bad, round(time.time() - t0), 's'); L.close()
