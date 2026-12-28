#!/bin/bash
# A27-CONFIRM-A batch: same commands on base and after, 4 workers each, one job at a time.
set -x
S=/tmp/claude-0/s/970835497026/scratchpad
O=/home/user/a27out
for side in base after; do
  cd /home/user/a27w/$side
  npx tsx $S/mirror-raw.mts /home/user/a27w/$side 800 $O/mirror-800-$side.json 4
done
for side in base after; do
  cd /home/user/a27w/$side
  npx tsx tools/sim-cli.ts exploits --mode smoke --matches 400 --proxies balanced --formats short,standard --no-power-rows --no-lane --workers 4 --no-gate --out $O/exploits-a18-400-$side
done
for side in base after; do
  cd /home/user/a27w/$side
  npx tsx tools/sim-cli.ts exploits --mode smoke --matches 400 --proxies balanced --formats short,standard --no-a18 --no-lane --workers 4 --no-gate --out $O/exploits-power-400-$side
done
echo ALLDONE
