#!/bin/bash
# spells.sh SCHOOL|"ids" OUT.png [extra js]: every spell of a school at four moments
cd /home/claude/night; { cat common.js; if [[ "$1" == *" "* || "$1" == =* ]]; then echo "window.IDS_='${1#=}';"; else echo "window.SCH_='$1';"; fi; echo "$3"; cat spells.js; } > _sp.js; python3 lab.py _sp.js "$2" 2>&1 | grep -v accounts | cut -c1-900
