#!/bin/bash
cd /home/claude/hd; for z in $(python3 -c "
import json
Z=list(json.load(open('/home/claude/hd/farz.json')))
print(' '.join(Z[$1::2]))"); do T=200 ./beasts.sh b_far b_${z}_a b_${z}_b b_${z}_m >> /tmp/far_$1.log 2>&1; done; echo DONE >> /tmp/far_$1.log
