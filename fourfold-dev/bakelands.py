# Fourfold dev: bakes each land's scenery into fourfold/art/land.  python3 bakelands.py [land ...]
import sys, json, os; sys.path.insert(0, '/home/claude/ff')
from labkit import Lab
OUT = '/home/claude/games/fourfold/art/land'; os.makedirs(OUT, exist_ok=True); JS = OUT + '/lands.json'; meta = json.load(open(JS)) if os.path.exists(JS) else {}
L = Lab(url='http://127.0.0.1:8765/fourfold-dev/bakeprops.bake.html'); L.pg.wait_for_function('window.landReady', timeout=60000)
for f in sorted(os.listdir('/home/claude/games/wayfarer/art/props')):
    if f.endswith('.bin') and not f.startswith('town_'): L.ev('f=>loadProps(f)', f[:-4])
for k in sys.argv[1:] or L.ev('Object.keys(LAND)'):
    r = L.ev('k=>bakeLand(k)', k); L.save(r['c'], f'{OUT}/{k}.webp'); L.save(r['n'], f'{OUT}/{k}_n.webp'); meta[k] = {'W': r['W'], 'H': r['H'], **r['out']}; json.dump(meta, open(JS, 'w'), separators=(',', ':')); print(k, r['W'], r['H'], os.path.getsize(f'{OUT}/{k}.webp') // 1024, 'KB', flush=True)
print(L.ev('errs'), L.log[:5]); L.close()
