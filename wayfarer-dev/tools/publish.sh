#!/bin/bash
# publish.sh "commit message": static checks, commit wayfarer + games.js, rebase on origin/main, push to main and gh-pages.
set -e
MSG="$1"; R=/home/claude/games; J=$R/wayfarer/js
for f in $J/*.js; do node --input-type=module --check < "$f" || { echo "SYNTAX FAIL $f"; exit 1; }; done
node /home/claude/wftest/imports.mjs $J | tail -1 | grep -q "imports OK" || { echo "IMPORT CHECK FAIL"; node /home/claude/wftest/imports.mjs $J; exit 1; }
python3 - <<'PYEOF' || { echo "DUPLICATE ITEM IDS: not publishing"; exit 1; }
import re, collections, sys
s = open('/home/claude/games/wayfarer/js/data.js').read()
d = [k for k, v in collections.Counter(re.findall(r"\b(?:BK|I|M|A|P|F|N)\('([a-z0-9_]+)'", s)).items() if v > 1]
print('duplicate item ids:', d) if d else None
sys.exit(1 if d else 0)
PYEOF
python3 - <<'PYEOF' || { echo "DUPLICATE NPC OR MOB KEYS: not publishing"; exit 1; }
import re, collections, sys
p = open('/home/claude/games/wayfarer/js/people.js').read(); d = open('/home/claude/games/wayfarer/js/data.js').read()
npc = [k for k, v in collections.Counter(re.findall(r"^  ([a-z0-9_]+): \{ name:", p, re.M)).items() if v > 1]
i = d.index('export const MOBS = {'); j = d.index('\n};', i); mb = d[i:j]
mob = [k for k, v in collections.Counter(re.findall(r"(?:^\s+|,\s*)([a-z0-9_]+): \{ n: ['\"]", mb, re.M)).items() if v > 1]
print('duplicate npc keys:', npc) if npc else None; print('duplicate mob keys:', mob) if mob else None
sys.exit(1 if npc or mob else 0)
PYEOF
# the live script: every written line in the game, rebuilt from the game so it is always current (wayfarer-dev/SCRIPT.md)
python3 -I /home/claude/wftest/tools/dumpscript.py /home/claude/wftest/script.json > /dev/null 2>&1 && python3 /home/claude/wftest/tools/script.py /home/claude/wftest/script.json $R/wayfarer-dev/SCRIPT.md && python3 /home/claude/wftest/tools/script_rest.py $R/wayfarer-dev/SCRIPT.md || echo "live script not rebuilt"
cd $R
git add wayfarer games.js wayfarer-dev/SCRIPT.md
if git diff --cached --quiet; then echo "nothing to commit"; else
git commit -q -m "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01NrgTDVBaaSetrYCb3MwSD3"; fi
git fetch -q --depth=50 origin main
if ! git merge-base --is-ancestor origin/main HEAD; then echo "origin/main moved: rebasing"; git rebase origin/main || { echo "REBASE FAILED"; git rebase --abort; exit 1; }; fi
git -c push.negotiate=true push origin HEAD:main 2>&1 | tail -3
git -c push.negotiate=true push origin HEAD:gh-pages 2>&1 | tail -3
date +%s > /home/claude/wftest/lastpush; git log --oneline -1
