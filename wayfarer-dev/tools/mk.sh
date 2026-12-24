#!/bin/bash
# mk.sh SEED MS [OPTIONS] [HOW] : lets monkey.js loose in the open browser (live.py). HOW: choir|harron|river|folly|mortal|old|test:NAME:STEPS (the state that a test leaves). Result: /tmp/live/r_SEED.txt
cd /home/claude/wftest; export LIVE=${LIVE:-/tmp/live}; python3 mk_go.py "$1" "$2" "${3:-{\}}" "$4"; N=900000 timeout 600 python3 l.py 590 < $LIVE/go.json > $LIVE/mk_$1.txt; python3 mkshow.py $LIVE/mk_$1.txt > $LIVE/r_$1.txt 2>&1
