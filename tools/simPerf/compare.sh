#!/bin/sh
# SIM-PERF: before/after on one machine. Plays the bench in a worktree of <base-ref> and in this tree, alternately,
# <rounds> times, and prints every line (take each cell's lowest: the machine only ever adds noise).
#   tools/simPerf/compare.sh <base-ref> [rounds] [worktree-dir]
base=$1; rounds=${2:-3}; wt=${3:-../ageborn-simperf-base}
[ -d "$wt" ] || git worktree add -q --detach "$wt" "$base"
git -C "$wt" checkout -q --detach "$base"
[ -e "$wt/node_modules" ] || ln -s "$(pwd)/node_modules" "$wt/node_modules"
mkdir -p "$wt/tools/simPerf" && cp tools/simPerf/identity.ts tools/simPerf/bench.sh "$wt/tools/simPerf/"
i=0
while [ $i -lt "$rounds" ]; do
  (cd "$wt" && ./tools/simPerf/bench.sh) | sed 's/^/base  /'
  ./tools/simPerf/bench.sh | sed 's/^/new   /'
  i=$((i + 1))
done
