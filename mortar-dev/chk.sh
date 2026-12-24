#!/bin/bash
# chk.sh files… : reads every file as a module, because node --check lets some mistakes in .js files pass
cd "$(dirname "$0")/../mortar/js"; [ $# -eq 0 ] && set -- *.js ages/*.js; bad=0
for f in "$@"; do cp "$f" /tmp/_chk.mjs; node --check /tmp/_chk.mjs >/tmp/_chk.txt 2>&1 || { bad=1; echo "$f"; grep -E "Error|mjs:" /tmp/_chk.txt | head -3; }; done; [ $bad -eq 0 ] && echo "all modules read"
