#!/bin/bash
cd /home/claude/night; { echo "$2"; cat common.js foes3.js; } > _f3.js; python3 lab.py _f3.js $1 2>&1 | grep -v "accounts\|404" | cut -c1-1500 | sort | uniq -c | head -12
