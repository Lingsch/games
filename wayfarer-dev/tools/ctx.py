#!/usr/bin/env python3
# ctx.py PATTERN WIDTH FILE...  -> prints each regex match with WIDTH characters either side
import re, sys
pat, w, files = re.compile(sys.argv[1]), int(sys.argv[2]), sys.argv[3:]
for f in files:
    s = open(f).read()
    for m in pat.finditer(s):
        a, b = max(0, m.start() - w), min(len(s), m.end() + w)
        ln = s.count('\n', 0, m.start()) + 1
        print(f"{f.split('/')[-1]}:{ln}: " + s[a:b].replace('\n', ' ⏎ '))
