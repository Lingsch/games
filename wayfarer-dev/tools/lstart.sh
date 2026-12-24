#!/bin/bash
# [LIVE=/tmp/live] [PORT=9222] [ROOT=/home/claude/games] lstart.sh W H [touch] : (again) opens the game in live.py. Two can stand side by side if each has its own LIVE and PORT
export LIVE=${LIVE:-/tmp/live}; PORT=${PORT:-9222}; ROOT=${ROOT:-/home/claude/games}; mkdir -p $LIVE/in
echo '{"quit":1}' > $LIVE/in/0.json 2>/dev/null; sleep 2; pkill -f "wftest/live.py $PORT" ; sleep .5; rm -rf $LIVE/in $LIVE/out $LIVE/ready; mkdir -p $LIVE/pics
(setsid nohup nice -n 2 python3 -u -I /home/claude/wftest/live.py $PORT $ROOT $1 $2 $3 > $LIVE/live.log 2>&1 &)
timeout 60 bash -c 'until [ -f $LIVE/ready ]; do sleep .5; done'; cat $LIVE/live.log
