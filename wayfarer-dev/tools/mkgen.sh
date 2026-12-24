#!/bin/bash
# mkgen.sh SEED MS HOW... : random players from general beginnings (choir harron river folly mortal old, or test:NAME), free to travel
cd /home/claude/wftest; export LIVE=${LIVE:-/tmp/live}; s=$1; ms=$2; shift 2
for n in "$@"; do while [ -e /tmp/hold_mk ]; do sleep 2; done; bash mk.sh $s $ms '{}' $n; echo "$s $n $(tail -1 $LIVE/r_$s.txt | cut -c1-120)" >> $LIVE/all.txt; s=$((s+1)); done; echo "MKGEN-DONE" >> $LIVE/all.txt
