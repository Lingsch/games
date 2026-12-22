#!/bin/bash
# gait.sh OUT.png "window.ROWS=[['wolf',{},{speed:1},2,.12],...];window.FR=8;"
cd /home/claude/night; { echo "$2"; cat common.js gait.js; } > _g.js; python3 lab.py _g.js $1 2>&1 | grep -v "accounts\|404" | cut -c1-900 | sort | uniq -c | head -${N:-12}
