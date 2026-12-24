#!/bin/bash
# real syntax check: node only checks .js properly when it knows they are modules
d=$(mktemp -d); bad=0
for f in /home/claude/games/wayfarer/js/*.js; do cp "$f" "$d/$(basename "$f" .js).mjs"; if ! node --check "$d/$(basename "$f" .js).mjs" 2>"$d/err"; then echo "BAD $(basename "$f")"; head -5 "$d/err"; bad=1; fi; done
rm -rf "$d"; [ $bad = 0 ] && echo "syntax OK"
node /home/claude/wftest/imports.mjs
