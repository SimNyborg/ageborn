#!/bin/sh
# Review job 9 item 7: the full batch (one node process at a time; about 20-30 min in all).
set -e
cd "$(dirname "$0")/../../.."
O=${OUT:-/tmp/claude-0/s/584639185814/scratchpad/bots}
mkdir -p "$O"
P=echo:echo,kettle:moss,ledger:rook,boomsworth:tempest
for f in short w1.stone w1.bronze w1.medieval; do
  npx tsx tools/review-drop1/bots/run.ts --format $f --tiers 3,7,10 --seeds 40 --pairs $P --out "$O/m.$f.jsonl"
done
# The Legion in Kettle's and Rook's Bronze plans (the drop's planSwaps, undone by the release gate)
for f in short w1.bronze; do
  npx tsx tools/review-drop1/bots/run.ts --format $f --tiers 3,7,10 --seeds 40 --pairs kettle:moss,rook:ledger,kettle:rook --legion 1 --out "$O/l.$f.jsonl"
done
# War Cry timing (VII+ only) against tier V, which holds and builds formations but does not time pushes to its cry
for f in short w1.medieval; do
  npx tsx tools/review-drop1/bots/run.ts --format $f --tiers 5,7 --seeds 40 --pairs tempest:boomsworth,tempest:moss,moss:ledger --out "$O/w.$f.jsonl"
done
