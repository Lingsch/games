#!/bin/bash
# csheet.sh OUT ZONE [kinds] [cell size] [cols] [roof tint] [angle]
cd /home/claude/hd; Z=$2; K=${3:-tall,row,hovel,shop,work,inn,villa,hall,temple,keep,barn,wall,tower,gate}; N=${4:-330}; C=${5:-5}; T=${6:-944936}; A=${7:-28}
L=""; for k in ${K//,/ }; do for z in ${Z//,/ }; do L="$L city/$z:${k}_$z:e0d4b8:$T@$A"; done; done
nice python3 psheet2.py $1 $N $N $C '{"p":0.24}' $L
