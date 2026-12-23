#!/bin/bash
# publish.sh VERSION "what changed" : stamps the build, puts it on top of the newest version on GitHub and pushes to both branches
set -e; cd "$(dirname "$0")/.."; V=$1; M=$2; [ -n "$V" ] && [ -n "$M" ]
sed -i "s/BUILD = '[^']*'/BUILD = '$V'/" mortar/js/ver.js; node mortar-dev/stamp.mjs; for f in mortar/js/*.js mortar/js/ages/*.js; do node --check $f; done
V=$V node -e "const fs=require('fs');let s=fs.readFileSync('games.js','utf8');const i=s.indexOf('folder: \"mortar\"'),j=s.indexOf('version: \"',i);if(i<0||j<0||j-i>80)throw 'games.js entry';const k=s.indexOf('\"',j+10);s=s.slice(0,j+10)+'Build '+process.env.V+s.slice(k);fs.writeFileSync('games.js',s)"
git add mortar mortar-dev games.js; git commit -q -m "Time and Mortar $V: $M" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
git fetch origin main; git rebase origin/main; git push origin main; git push origin main:gh-pages; git ls-remote origin main gh-pages; git log --oneline -1
