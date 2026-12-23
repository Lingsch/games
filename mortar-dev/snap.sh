#!/bin/bash
# snap.sh DEST : copies the game, its tools and the shared files into DEST so a test can run while work goes on here
D=$1; mkdir -p $D && rm -rf $D/mortar $D/mortar-dev && cp -r /home/claude/games/mortar /home/claude/games/mortar-dev $D/ && mkdir -p $D/vendor && cp /home/claude/games/vendor/three.module.min.js $D/vendor/ && cp /home/claude/games/sync.js $D/ && sed -i "s#'/home/claude/games'#'$D'#" $D/mortar-dev/shot.mjs && mkdir -p $D/out && echo "copied to $D"
