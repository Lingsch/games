#!/bin/bash
# runw.sh MODULE [names...]: build a module (all functions that start with w_, sh_ or the given names) and draw its sheet
cd /home/claude/hd; M=$1; shift; N="$@"; [ -z "$N" ] && N=$(grep -oP '^def \K(w_|sh_|a_|c_|k_|x_)\w+' $M.py | tr '\n' ' ')
python3 build.py $M $M.json $N 2>&1 | grep -v "^Read\|^$" | tail -${T:-3}
