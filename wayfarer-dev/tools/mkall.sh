#!/bin/bash
# mkall.sh FIRSTSEED MS NAME... : one random player after another, each from the state that a test leaves behind. Summary in $LIVE/all.txt
cd /home/claude/wftest; export LIVE=${LIVE:-/tmp/live}; s=$1; ms=$2; shift 2
for n in "$@"; do while [ -e /tmp/hold_mk ]; do sleep 2; done; bash mk.sh $s $ms '{stay:1}' test:$n; echo "$s $n $(tail -1 $LIVE/r_$s.txt | cut -c1-120)" >> $LIVE/all.txt; s=$((s+1)); done; echo "MKALL-DONE" >> $LIVE/all.txt
