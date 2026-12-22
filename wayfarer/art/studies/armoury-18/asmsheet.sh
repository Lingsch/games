#!/bin/bash
# asmsheet.sh OUT.png W H COLS OPTS body...: assemble bodies and draw them
cd /home/claude/hd; O=$1; W=$2; H=$3; C=$4; X=$5; shift 5; python3 asm.py /home/claude/hd/_asm.json "$@" && python3 ws.py $O _asm.json $W $H $C "$X"
