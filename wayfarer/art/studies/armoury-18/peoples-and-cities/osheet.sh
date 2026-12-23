#!/bin/bash
# osheet.sh OUT SIZE COLS STONE GROUND ANGLE PITCH names...
cd /home/claude/hd; O=$1 S=$2 C=$3 A=$4 B=$5 G=$6 P=$7; shift 7; L=""; for n in $@; do L="$L hole/$n:$n:$A:$B@$G"; done
nice python3 psheet2.py $O $S $S $C "{\"p\":$P}" $L
