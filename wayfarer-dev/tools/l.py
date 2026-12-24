#!/usr/bin/env python3
"""l.py [seconds] < steps.json : hands steps to live.py and prints what came back. Steps: a list of {js|btn|tap|key|hold+ms|type|wait|until+max|shot|size|reload}"""
import sys, json, time, os
t = float(sys.argv[1]) if len(sys.argv) > 1 else 240; L = json.loads(sys.stdin.read()); D = os.environ.get('LIVE', '/tmp/live'); n = '%d.json' % (time.time() * 1000)
open(f'{D}/in/{n}.t', 'w').write(json.dumps(L if isinstance(L, dict) else {'do': L})); os.rename(f'{D}/in/{n}.t', f'{D}/in/{n}'); t0 = time.time()
while time.time() - t0 < t:
    if os.path.exists(f'{D}/out/{n}'): print(open(f'{D}/out/{n}').read()[:int(os.environ.get('N', 6000))]); break
    time.sleep(.1)
else: print('NO ANSWER in', t)
