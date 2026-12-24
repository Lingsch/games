#!/bin/bash
# freeze.sh NAME : a frozen copy of the working tree at /home/claude/NAME, so that editing can go on while it is tested
cd /home/claude; n=$1; [ -d $n ] || cp -al rc14 $n; rm -rf $n/wayfarer; cp -a games/wayfarer $n/wayfarer && cp -f --remove-destination games/games.js $n/games.js; echo "frozen $n $(date +%H:%M)"
