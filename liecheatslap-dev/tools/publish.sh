#!/bin/bash
# tools/publish.sh "what changed"  : builds the site folder, copies it into the games site, bumps the version shown there, commits and pushes
# This folder normally sits in the games site (Lingsch/games) as liecheatslap-dev, and goes up with the page. From anywhere else, say where the site is with SITE=/path
# Raise "version" in package.json first. DRY=1 shows what would change and pushes nothing
set -e
cd "$(dirname "$0")/.."; ROOT=$(pwd); V=$(node -p "require('./package.json').version"); SHORT=${V%.0}
node tools/build.mjs --site
S=${SITE:-/home/claude/games}; [ -f "$ROOT/../games.js" ] && [ -z "$SITE" ] && S=$(cd "$ROOT/.." && pwd); cd "$S"; git fetch -q origin main; git merge -q --ff-only origin/main || { echo "the site has other changes: merge by hand"; exit 1; }
rm -rf liecheatslap; cp -r "$ROOT/dist/site" liecheatslap
python3 - "$SHORT" <<'PY'
import re,sys
p='games.js'; s=open(p).read(); i=s.index('folder: "liecheatslap"'); j=s.index('version: "',i); k=s.index('",',j); s=s[:j]+'version: "Build '+sys.argv[1]+s[k:]; open(p,'w').write(s)
PY
node -e "global.window={}; require('$S/games.js'); const g=window.GAMES.find(x=>x.folder==='liecheatslap'); console.log(window.GAMES.length, g.title, g.version)"
[ -n "$DRY" ] && { git status --short; git checkout -q -- liecheatslap games.js; echo "dry run: nothing committed or pushed"; exit 0; }
git add liecheatslap games.js; [ -d liecheatslap-dev ] && git add liecheatslap-dev
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Lie, Cheat and Slap $SHORT: $1

Co-Authored-By: Claude <noreply@anthropic.com>"
git push -q origin HEAD:main HEAD:gh-pages && git log --oneline -1
