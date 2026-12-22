#!/bin/bash
# strip.sh OUT.png "setup js"
cd /home/claude/night; { cat common.js; echo "$2"; cat strip.js; } > _st.js; python3 lab.py _st.js "$1" 2>&1 | grep -v "accounts\|404" | cut -c1-700
