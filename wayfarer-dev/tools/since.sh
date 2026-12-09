#!/bin/bash
# minutes since the last push
L=$(cat /home/claude/wftest/lastpush 2>/dev/null || echo 0); echo "[minutes since last push: $(( ($(date +%s) - L) / 60 ))]"
