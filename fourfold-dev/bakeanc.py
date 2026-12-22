# Fourfold dev: likenesses of the twelve ancients into fourfold/art/anc.  python3 bakeanc.py [id ...]
import sys, os, json, base64, subprocess; sys.path.insert(0, '/home/claude/ff')
from labkit import Lab
OUT = '/home/claude/games/fourfold/art/anc'; os.makedirs(OUT, exist_ok=True)
A = json.loads(subprocess.check_output(['node', '-e', "import('/home/claude/games/fourfold/js/ancients.js').then(m=>console.log(JSON.stringify(m.ANCIENT.map(a=>({id:a.id,art:a.art,col:a.col})))))"]))
V = json.load(open('/home/claude/games/fourfold-dev/ancviews.json')) if os.path.exists('/home/claude/games/fourfold-dev/ancviews.json') else {}
L = Lab(url='http://127.0.0.1:8765/fourfold-dev/bake.html'); L.pg.wait_for_function('window.bakeReady', timeout=60000)
for a in A:
    if sys.argv[1:] and a['id'] not in sys.argv[1:]: continue
    r = L.ev('([k,o])=>portrait(k,o)', [a['art'], {**{'col': a['col']}, **V.get(a['id'], {})}]); open(f"{OUT}/{a['id']}.webp", 'wb').write(base64.b64decode(r['u'].split(',')[1])); print(a['id'], a['art'], [round(q, 1) for q in r['s']], flush=True)
print(L.ev('errs')); L.close()
