#!/bin/bash
# link.sh [ROOT]: every script loaded in node with an empty page round it: names that are not exported, and errors while loading
cd /tmp/wfaudit; WFJS=${1:-/home/claude/games}/wayfarer/js/ node -e "import('/tmp/wfaudit/load2.mjs').then(async m=>{const e=await m.load();console.log(e.length?'LINK ERRORS '+JSON.stringify(e.slice(0,8),null,1):'links OK');process.exit(0)})" 2>&1 | tail -12
WFJS=${1:-/home/claude/games}/wayfarer/js/ node /tmp/wfaudit/ns.mjs 2>&1 | grep -v '^names OK' | head -20
# a hook that a later file replaces instead of putting something round it
python3 -I /home/claude/keep/wfaudit/hooks.py ${1:-/home/claude/games} -q | grep -v '^hooks OK'
exit 0
