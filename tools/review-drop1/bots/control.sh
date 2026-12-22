#!/bin/sh
# Review job 9 item 7: the control batch, the same matches with the AI's signature rules off (GATES' G5 seat).
set -e
cd "$(dirname "$0")/../../.."
O=${OUT:-/tmp/claude-0/s/584639185814/scratchpad/bots}
P=echo:echo,kettle:moss,ledger:rook,boomsworth:tempest
npx tsx tools/review-drop1/bots/run.ts --format short --tiers 3,7,10 --seeds 40 --pairs $P --sigoff 1 --out "$O/c.short.jsonl"
npx tsx tools/review-drop1/bots/run.ts --format short --tiers 3,7,10 --seeds 40 --pairs kettle:moss,rook:ledger,kettle:rook --legion 1 --sigoff 1 --out "$O/cl.short.jsonl"
