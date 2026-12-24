#!/bin/bash
# run1.sh NAME PORT [ROOT]: one test in the background; its log is /tmp/run1/NAME.log, its pictures /tmp/run1/NAME/
n=$1; mkdir -p /tmp/run1/$n; cd /home/claude/wftest; bash link.sh ${3:-/home/claude/games} | grep -q "links OK" || { echo "LINK ERRORS: not started"; bash link.sh ${3:-/home/claude/games}; exit 1; }
XOUT=/tmp/run1/$n WFROOT=${3:-/home/claude/games} timeout 900 nice -n 5 python3 -u -I /tmp/x_runroot.py $n.json --port $2 > /tmp/run1/$n.log 2>&1; echo "DONE rc=$?" >> /tmp/run1/$n.log
