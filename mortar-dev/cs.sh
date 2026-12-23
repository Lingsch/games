#!/bin/bash
# cs.sh OUT cols step zoom ids [extra query] : one sheet of Constantinople's models
cd /home/claude/games/mortar-dev && node shot.mjs "mortar-dev/sheet.html?age=${AGE:-const}&cols=$2&step=$3&zoom=$4&ids=$5&$6" /home/claude/mortar/out/$1.png ${W:-1400} ${H:-1000} 1 2>&1 | tail -5
