#!/bin/bash
# x_queue.sh ROOT TAG PORT : takes tests one by one from the top of /tmp/TAG_queue until it is empty, so that two of these can share one list.
# Results in /tmp/TAG_progress, logs /tmp/TAG_NAME.txt, pictures /tmp/TAG_pics. While /tmp/hold_PORT exists it does not start the next one.
root=$1; tag=$2; port=$3; q=/tmp/${tag}_queue; n0=0; cd /home/claude/wftest; mkdir -p /tmp/${tag}_pics
while :; do
  while [ -e /tmp/hold_$port ]; do sleep 2; done
  n=$(flock /tmp/${tag}_lock bash -c "head -1 $q; sed -i 1d $q"); [ -z "$n" ] && break
  XOUT=/tmp/${tag}_pics WFROOT=$root nice -n 5 timeout 900 python3 -u -I /tmp/x_runroot.py $n.json --port $port > /tmp/${tag}_$n.txt 2>&1
  rc=$?
  c=$(grep -cE "EXPECT FAILED|step [0-9]+ threw|pageerror" /tmp/${tag}_$n.txt)
  e=$(grep -o "console errors ([0-9]*)" /tmp/${tag}_$n.txt | tail -1)
  echo "$n fails=$c ${e:-NO-SUMMARY} rc=$rc" >> /tmp/${tag}_progress; n0=$((n0+1))
done
echo "WORKER-DONE $port $n0" >> /tmp/${tag}_progress
