#!/bin/bash
# publish.sh DIR MSGFILE : puts DIR's wayfarer and wayfarer-dev, and Wayfarer's own entry of games.js, on top of whatever is on main right now, and sends that to main and gh-pages
set -e
D=$1; M=$2; export GIT_INDEX_FILE=/tmp/pub.index; rm -f $GIT_INDEX_FILE
G="git --git-dir=/home/claude/games/.git --work-tree=$D -c user.name=Claude -c user.email=noreply@anthropic.com"
$G fetch -q --depth=50 origin main; P=$($G rev-parse origin/main); echo "on top of $($G log --oneline -1 $P)"
cd $D; $G read-tree $P; $G add -A wayfarer wayfarer-dev
$G show $P:games.js > /tmp/games.main.js
python3 - "$D/games.js" <<'P'
import re,sys
a=open('/tmp/games.main.js').read();b=open(sys.argv[1]).read();R=re.compile(r'  \{\n    title: "Wayfarer",.*?\n  \}',re.S)
x=R.search(a);y=R.search(b);assert x and y;m=a[:x.start()]+y.group(0)+a[x.end():];open('/tmp/games.merged.js','w').write(m)
P
B=$($G hash-object -w /tmp/games.merged.js); $G update-index --cacheinfo 100644,$B,games.js
T=$($G write-tree); C=$($G commit-tree $T -p $P -F $M); echo "commit $C"; $G diff --stat $P $C | tail -12
[ "$3" = dry ] && exit 0
$G -c push.negotiate=true push -q origin $C:refs/heads/main && $G -c push.negotiate=true push -q origin $C:refs/heads/gh-pages && echo pushed && echo $C > /tmp/pub.commit
